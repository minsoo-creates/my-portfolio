import { getStore } from "@netlify/blobs";
import process from "node:process";
import { instagramHandle } from "../../src/data/instagram.mjs";

const graphBases = new Map([
  ["instagram", "https://graph.instagram.com/v25.0/"],
  ["unified", "https://graph.facebook.com/v27.0/"],
]);
const dayInMilliseconds = 24 * 60 * 60 * 1000;
const weekInMilliseconds = 7 * dayInMilliseconds;

function hasCounts(counts) {
  return Number.isSafeInteger(counts?.followers) && counts.followers >= 0 &&
    Number.isSafeInteger(counts?.posts) && counts.posts >= 0;
}

function snapshotKey(date) {
  return `${instagramHandle}/${date.toISOString().slice(0, 10)}`;
}

function instagramAccount() {
  const {
    INSTAGRAM_ACCESS_TOKEN: token,
    INSTAGRAM_USER_ID: userId,
    INSTAGRAM_LOGIN_MODE: loginMode = "instagram",
  } = process.env;
  const graphBase = graphBases.get(loginMode);
  if (!token || !userId || !/^\d+$/.test(userId) || !graphBase) {
    throw new Error("Instagram API configuration is invalid.");
  }

  return { url: new URL(userId, graphBase), headers: { Authorization: `Bearer ${token}` } };
}

export async function fetchInstagramCounts() {
  const { url, headers } = instagramAccount();
  url.searchParams.set("fields", "username,followers_count,media_count");
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Instagram counts could not be fetched.");

  const { username, followers_count: followers, media_count: posts } = await response.json();
  const counts = { followers, posts };
  if (typeof username !== "string" || username.toLowerCase() !== instagramHandle || !hasCounts(counts)) {
    throw new Error("Instagram returned invalid account counts.");
  }
  return counts;
}

function utcDayStart(date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

async function fetchFollowerChangeForRange(start, end) {
  const { url, headers } = instagramAccount();
  url.pathname += "/insights";
  const metricName = "follows_and_unfollows";

  url.search = new URLSearchParams({
    metric: metricName,
    period: "day",
    metric_type: "total_value",
    breakdown: "follow_type",
    since: String(start / 1000),
    until: String(end / 1000 - 1),
  });

  const response = await fetch(url, { headers, signal: AbortSignal.timeout(2500) });
  if (!response.ok) return null;

  const { data } = await response.json();
  const total = Array.isArray(data) ? data.find((metric) => metric?.name === metricName)?.total_value : null;
  const breakdown = Array.isArray(total?.breakdowns) && total.breakdowns.find(
    (entry) => Array.isArray(entry?.dimension_keys) && entry.dimension_keys.length === 1 && entry.dimension_keys[0] === "follow_type",
  );
  if (!Array.isArray(breakdown?.results)) return null;
  if (breakdown.results.length === 0) return total.value === 0 ? 0 : null;

  let follows = null;
  let unfollows = null;
  for (const row of breakdown.results) {
    if (!Array.isArray(row?.dimension_values) || row.dimension_values.length !== 1 ||
        !Number.isSafeInteger(row.value) || row.value < 0) return null;
    const [type] = row.dimension_values;
    if (type === "FOLLOWER" && follows === null) follows = row.value;
    else if (type === "NON_FOLLOWER" && unfollows === null) unfollows = row.value;
    else if (type !== "UNKNOWN" || row.value !== 0) return null;
  }

  if (follows !== null && unfollows !== null) return follows - unfollows;
  // An omitted category is only safe to treat as zero if Meta confirms the total.
  const reportedCount = follows ?? unfollows;
  return reportedCount !== null && total.value === reportedCount ? (follows ?? 0) - (unfollows ?? 0) : null;
}

export function fetchInstagramFollowerChange(date = new Date()) {
  const end = utcDayStart(date);
  return fetchFollowerChangeForRange(end - weekInMilliseconds, end);
}

export function fetchInstagramDailyFollowerChanges(date = new Date()) {
  const start = utcDayStart(date) - weekInMilliseconds;
  return Promise.all(Array.from({ length: 7 }, async (_, index) => {
    const day = start + index * dayInMilliseconds;
    const change = await fetchFollowerChangeForRange(day, day + dayInMilliseconds).catch(() => null);
    return { date: new Date(day).toISOString().slice(0, 10), change };
  }));
}

export async function saveInstagramSnapshot(counts, date = new Date()) {
  const store = getStore("instagram-metrics");
  await store.setJSON(snapshotKey(date), counts, { onlyIfNew: true });
}

export async function readInstagramWeeklyChange(date = new Date()) {
  const store = getStore("instagram-metrics");
  const weekAgo = new Date(date.getTime() - weekInMilliseconds);
  const [current, previous] = await Promise.all([
    store.get(snapshotKey(date), { type: "json" }),
    store.get(snapshotKey(weekAgo), { type: "json" }),
  ]);
  if (!hasCounts(current) || !hasCounts(previous)) return null;

  return {
    followers: current.followers - previous.followers,
    posts: current.posts - previous.posts,
  };
}

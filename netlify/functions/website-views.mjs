import { getStore } from "@netlify/blobs";

const headers = { "Cache-Control": "no-store" };
const dayLength = 86_400_000;
const reportingTimeZone = "America/New_York";

export function weekEndingOn(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: reportingTimeZone, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(date);
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const end = Date.UTC(year, month - 1, day);
  return Array.from({ length: 7 }, (_, index) =>
    new Date(end - (6 - index) * dayLength).toISOString().slice(0, 10));
}

async function recordView(store, day) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await store.getWithMetadata(day, { type: "json" });
    const count = (current?.data ?? 0) + 1;
    const condition = current ? { onlyIfMatch: current.etag } : { onlyIfNew: true };
    if ((await store.setJSON(day, count, condition)).modified) return count;
  }
  throw new Error("Website view count contention");
}

export default async function websiteViews(request) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { ...headers, Allow: "POST" } });

  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin !== url.origin) return new Response(null, { status: 403, headers });

  try {
    const store = getStore({ name: "website-views", consistency: "strong" });
    const dates = weekEndingOn();
    const today = dates.at(-1);
    const count = await recordView(store, today);

    if (!url.searchParams.has("summary")) return new Response(null, { status: 204, headers });

    const counts = await Promise.all(dates.map((date) =>
      date === today ? count : store.get(date, { type: "json" })));
    const firstRecord = counts.findIndex((value) => value !== null);
    const days = dates.map((date, index) => ({
      date,
      views: index < firstRecord ? null : counts[index] ?? 0,
    }));
    return Response.json({ days }, { headers });
  } catch (error) {
    console.error("Website views unavailable", error);
    return new Response(null, { status: 503, headers });
  }
}

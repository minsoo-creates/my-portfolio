import process from "node:process";
import { instagramHandle } from "../../src/data/instagram.mjs";

const graphBases = new Map([
  ["instagram", "https://graph.instagram.com/v25.0/"],
  ["unified", "https://graph.facebook.com/v27.0/"],
]);

const unavailable = () => Response.json({ error: "Instagram metrics are unavailable." }, {
  status: 503,
  headers: { "Cache-Control": "no-store" },
});

function mediaLink(value, allowedHost) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port &&
        allowedHost.test(url.hostname)) return url.href;
  } catch {
    // An invalid URL is unusable by the browser.
  }
  return null;
}

async function videoWithViews(video, graphBase, headers) {
  const url = new URL(`${video.id}/insights`, graphBase);
  url.searchParams.set("metric", "views");

  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(2000) });
    if (!response.ok) return video;

    const { data } = await response.json();
    const views = Array.isArray(data) ? data.find((metric) => metric?.name === "views")?.values?.[0]?.value : undefined;
    return Number.isSafeInteger(views) && views >= 0 ? { ...video, views } : video;
  } catch {
    // The video preview is still available without Insights.
    return video;
  }
}

async function recentVideos(graphBase, userId, headers) {
  const url = new URL(`${userId}/media`, graphBase);
  url.searchParams.set("fields", "id,media_type,media_url,thumbnail_url,permalink,timestamp");
  url.searchParams.set("limit", "20");

  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(2500) });
    if (!response.ok) return null;

    const { data } = await response.json();
    if (!Array.isArray(data)) return null;

    const videos = [];
    const newest = [...data].sort((a, b) => Date.parse(b?.timestamp) - Date.parse(a?.timestamp));
    for (const item of newest) {
      if (item?.media_type !== "VIDEO" || typeof item.id !== "string" || !/^\d+$/.test(item.id)) continue;
      const permalink = mediaLink(item.permalink, /(^|\.)instagram\.com$/);
      if (!permalink) continue;

      const cdnHost = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/;
      const publishedAt = Date.parse(item.timestamp);
      videos.push({
        id: item.id,
        ...(Number.isFinite(publishedAt) ? { publishedAt: new Date(publishedAt).toISOString() } : {}),
        permalink,
        thumbnail: mediaLink(item.thumbnail_url, cdnHost),
        url: mediaLink(item.media_url, cdnHost),
      });
      if (videos.length === 6) break;
    }
    return await Promise.all(videos.map((video) => videoWithViews(video, graphBase, headers)));
  } catch {
    return null;
  }
}

export const config = { method: "GET" };

export default async function instagram() {
  const {
    INSTAGRAM_ACCESS_TOKEN: token,
    INSTAGRAM_USER_ID: userId,
    INSTAGRAM_LOGIN_MODE: loginMode = "instagram",
  } = process.env;
  if (!token || !userId || !/^\d+$/.test(userId)) return unavailable();

  const graphBase = graphBases.get(loginMode);
  if (!graphBase) return unavailable();

  const url = new URL(userId, graphBase);
  url.searchParams.set("fields", "username,followers_count,media_count");

  const headers = { Authorization: `Bearer ${token}` };

  try {
    const [response, videos] = await Promise.all([
      fetch(url, { headers, signal: AbortSignal.timeout(5000) }),
      recentVideos(graphBase, userId, headers),
    ]);
    if (!response.ok) return unavailable();

    const { username, followers_count: followers, media_count: posts } = await response.json();
    if (username?.toLowerCase() !== instagramHandle ||
        !Number.isSafeInteger(followers) || followers < 0 ||
        !Number.isSafeInteger(posts) || posts < 0) return unavailable();

    return Response.json({ followers, posts, videos: videos ?? [] }, {
      headers: {
        "Cache-Control": videos ? "public, max-age=300" : "public, max-age=60",
        "Netlify-CDN-Cache-Control": videos
          ? "public, s-maxage=300, stale-while-revalidate=60, durable"
          : "public, s-maxage=60, durable",
      },
    });
  } catch {
    return unavailable();
  }
}

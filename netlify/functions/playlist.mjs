import process from "node:process";
import { playlistId, recentTrackLimit } from "../../src/data/music.mjs";

const uncached = { "Cache-Control": "no-store" };
const cached = {
  "Cache-Control": "public, max-age=60",
  "Netlify-CDN-Cache-Control": "public, s-maxage=600, stale-while-revalidate=60, durable",
};

export const config = { method: "GET" };

function artworkUrl(thumbnails) {
  for (const size of ["high", "medium", "default"]) {
    const candidate = thumbnails?.[size]?.url;
    if (typeof candidate === "string" && /^https:\/\/i(?:9)?\.ytimg\.com\//.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

export default async function playlist() {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return Response.json({ error: "Playlist unavailable." }, { status: 503, headers: uncached });

  const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
  url.searchParams.set("part", "snippet");
  url.searchParams.set("playlistId", playlistId);
  url.searchParams.set("maxResults", "50");
  url.searchParams.set("fields", "nextPageToken,items(snippet(publishedAt,title,position,resourceId(videoId),videoOwnerChannelTitle,thumbnails(high(url),medium(url),default(url))))");
  url.searchParams.set("key", key);

  try {
    const signal = AbortSignal.timeout(8000);
    let latest = [];
    let pageToken;
    do {
      if (pageToken) url.searchParams.set("pageToken", pageToken);
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error("Playlist unavailable");
      const page = await response.json();
      if (!Array.isArray(page.items)) throw new Error("Invalid playlist response");

      for (const { snippet } of page.items) {
        const id = snippet?.resourceId?.videoId;
        const title = snippet?.title?.trim();
        const addedAt = Date.parse(snippet?.publishedAt);
        if (!id || !/^[\w-]{11}$/.test(id) || !title || !Number.isFinite(addedAt) ||
          title === "Private video" || title === "Deleted video") continue;
        latest.push({
          id, title, addedAt, position: snippet.position,
          artist: snippet.videoOwnerChannelTitle?.trim() || "",
          artwork: artworkUrl(snippet.thumbnails),
        });
      }
      latest.sort((a, b) => b.addedAt - a.addedAt || b.position - a.position);
      latest = latest.slice(0, recentTrackLimit);
      pageToken = page.nextPageToken;
    } while (pageToken);

    const tracks = latest.map(({ id, title, artist, artwork }) => ({ id, title, artist, artwork }));
    return Response.json({ tracks }, { headers: cached });
  } catch {
    return Response.json({ error: "Playlist unavailable." }, { status: 503, headers: uncached });
  }
}

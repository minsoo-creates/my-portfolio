import { fetchInstagramCounts, fetchInstagramFollowerChange, readInstagramWeeklyChange } from "../lib/instagram-metrics.mjs";

export const config = { method: "GET" };

export default async function instagram() {
  try {
    const [counts, followerChange, snapshots] = await Promise.all([
      fetchInstagramCounts(),
      fetchInstagramFollowerChange().catch(() => null),
      readInstagramWeeklyChange().catch(() => null),
    ]);
    const followers = followerChange ?? snapshots?.followers ?? null;
    const posts = snapshots?.posts ?? null;
    const weeklyChange = followers === null && posts === null ? null : { followers, posts };

    return Response.json({ ...counts, weeklyChange }, {
      headers: {
        "Cache-Control": "public, max-age=300",
        "Netlify-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=60, durable",
      },
    });
  } catch {
    return Response.json({ error: "Instagram metrics are unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}

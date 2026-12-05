import { fetchInstagramDailyFollowerChanges } from "../lib/instagram-metrics.mjs";

export const config = { method: "GET" };

export default async function instagramDaily() {
  const days = await fetchInstagramDailyFollowerChanges();
  const edgeLifetime = days.every(({ change }) => change !== null) ? 900 : 300;

  return Response.json({ days }, {
    headers: {
      "Cache-Control": "public, max-age=300",
      "Netlify-CDN-Cache-Control": `public, s-maxage=${edgeLifetime}, stale-while-revalidate=60, durable`,
    },
  });
}

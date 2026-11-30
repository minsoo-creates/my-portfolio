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

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return unavailable();

    const { username, followers_count: followers, media_count: posts } = await response.json();
    if (username?.toLowerCase() !== instagramHandle ||
        !Number.isSafeInteger(followers) || followers < 0 ||
        !Number.isSafeInteger(posts) || posts < 0) return unavailable();

    return Response.json({ followers, posts }, {
      headers: {
        "Cache-Control": "public, max-age=300",
        "Netlify-CDN-Cache-Control": "public, s-maxage=900, stale-while-revalidate=300, durable",
      },
    });
  } catch {
    return unavailable();
  }
}

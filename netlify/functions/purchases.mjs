import process from "node:process";

const endpoint = /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/;
const monthPattern = /^20\d{2}-(0[1-9]|1[0-2])$/;

export const config = { method: "GET" };

export default async function purchases() {
  const headers = { "Cache-Control": "no-store" };
  const feedUrl = process.env.PURCHASES_FEED_URL?.trim();
  if (!feedUrl) return Response.json({ items: [] }, { headers });

  try {
    if (!endpoint.test(feedUrl)) throw new Error("Invalid feed URL");
    const response = await fetch(feedUrl, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Feed unavailable");

    const { items } = await response.json();
    if (!Array.isArray(items)) throw new Error("Invalid feed");
    const approved = items.flatMap((item) => {
      const name = typeof item?.name === "string" ? item.name.trim() : "";
      const month = item?.month;
      return name && name.length <= 90 && typeof month === "string" && monthPattern.test(month)
        ? [{ name, month }]
        : [];
    }).sort((a, b) => b.month.localeCompare(a.month)).slice(0, 5);

    return Response.json({ items: approved }, { headers });
  } catch {
    return Response.json({ items: [] }, { status: 503, headers });
  }
}

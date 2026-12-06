import { getStore } from "@netlify/blobs";
import { fromZonedTime } from "date-fns-tz";

const headers = { "Cache-Control": "no-store" };
const dayLength = 86_400_000;
const reportingTimeZone = "America/New_York";

export function reportingWindow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: reportingTimeZone, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(date);
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const startOfDay = Date.UTC(year, month - 1, day);
  const dayKey = (offset) => new Date(startOfDay + offset * dayLength).toISOString().slice(0, 10);
  return {
    today: dayKey(0),
    completedDates: Array.from({ length: 7 }, (_, index) => dayKey(index - 7)),
    nextUpdateAt: fromZonedTime(dayKey(1) + "T00:00:00", reportingTimeZone).toISOString(),
  };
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
  const isTracking = request.method === "POST";
  if (!isTracking && request.method !== "GET") {
    return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, POST" } });
  }

  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (isTracking && origin !== url.origin) return new Response(null, { status: 403, headers });

  try {
    const store = getStore({ name: "website-views", consistency: "strong" });
    const { today, completedDates, nextUpdateAt } = reportingWindow();
    if (isTracking) {
      await recordView(store, today);
      if (!url.searchParams.has("summary")) return new Response(null, { status: 204, headers });
    }

    const counts = await Promise.all(completedDates.map((date) => store.get(date, { type: "json" })));
    const firstRecord = counts.findIndex((value) => value !== null);
    const days = completedDates.map((date, index) => ({
      date,
      views: firstRecord === -1 || index < firstRecord ? null : counts[index] ?? 0,
    }));
    return Response.json({ days, nextUpdateAt }, { headers });
  } catch (error) {
    console.error("Website views unavailable", error);
    return new Response(null, { status: 503, headers });
  }
}

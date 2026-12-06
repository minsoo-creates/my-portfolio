import { timingSafeEqual } from "node:crypto";
import process from "node:process";
import { getStore } from "@netlify/blobs";
import { parseTokenActivityDays, parseTokenActivitySnapshot } from "../../src/data/tokenActivity.mjs";

const headers = { "Cache-Control": "no-store" };
const blobKey = "daily-totals";
const easternDate = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short", timeZone: "America/New_York",
});

function authorized(request) {
  const secret = process.env.TOKEN_ACTIVITY_SYNC_KEY;
  if (!secret || secret.length < 32) return false;
  const expected = Buffer.from("Bearer " + secret);
  const supplied = Buffer.from(request.headers.get("Authorization") ?? "");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function activityStore() {
  return getStore({ name: "token-activity", consistency: "strong" });
}

export default async function tokenActivity(request) {
  if (request.method === "GET") {
    try {
      const snapshot = parseTokenActivitySnapshot(await activityStore().get(blobKey, { type: "json" }));
      return Response.json({ snapshot }, { headers });
    } catch {
      return new Response(null, { status: 503, headers });
    }
  }

  if (request.method !== "PUT") return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, PUT" } });
  if (!authorized(request)) return new Response(null, { status: 401, headers });

  const body = await request.text();
  if (body.length > 24_576) return new Response(null, { status: 413, headers });

  let days;
  try {
    days = parseTokenActivityDays(JSON.parse(body));
  } catch {
    return new Response(null, { status: 400, headers });
  }

  const now = new Date();
  const asOf = now.toISOString().slice(0, 10);
  if (!days || days.at(-1).date > asOf) return new Response(null, { status: 400, headers });

  try {
    await activityStore().setJSON(blobKey, { asOf, updatedOn: easternDate.format(now), days });
    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

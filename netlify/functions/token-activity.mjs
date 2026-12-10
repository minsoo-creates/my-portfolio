import { Buffer } from "node:buffer";
import { timingSafeEqual } from "node:crypto";
import process from "node:process";
import { getStore } from "@netlify/blobs";
import { parseTokenActivitySnapshot, tokenActivityEasternDate } from "../../src/data/tokenActivity.mjs";

const headers = { "Cache-Control": "no-store" };
const blobKey = "daily-totals";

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
  if (body.length > 49_152) return new Response(null, { status: 413, headers });

  let snapshot;
  try {
    const data = JSON.parse(body);
    if (Array.isArray(data)) {
      const now = new Date();
      snapshot = parseTokenActivitySnapshot({
        asOf: now.toISOString().slice(0, 10), updatedOn: tokenActivityEasternDate(now), days: data,
      });
    } else {
      const combined = parseTokenActivitySnapshot(data);
      if (combined?.capturedAt) snapshot = combined;
    }
  } catch {
    return new Response(null, { status: 400, headers });
  }
  if (!snapshot) return new Response(null, { status: 400, headers });

  try {
    await activityStore().setJSON(blobKey, snapshot);
    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

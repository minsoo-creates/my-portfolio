import { fetchInstagramCounts, saveInstagramSnapshot } from "../lib/instagram-metrics.mjs";

export const config = { schedule: "@daily" };

export default async function instagramSnapshot() {
  const date = new Date();
  const counts = await fetchInstagramCounts();
  await saveInstagramSnapshot(counts, date);
  return new Response(null, { status: 204 });
}

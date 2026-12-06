import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";

import { maxTokenActivityDays, parseTokenActivitySnapshot } from "../src/data/tokenActivity.mjs";

const output = new URL("../src/data/codexUsage.json", import.meta.url);
const publish = process.argv.includes("--publish");
const syncKey = process.env.TOKEN_ACTIVITY_SYNC_KEY;
const syncUrl = "https://minsooku.netlify.app/.netlify/functions/token-activity";

if (publish && (!syncKey || syncKey.length < 32)) {
  throw new Error("Set TOKEN_ACTIVITY_SYNC_KEY for the token activity uploader.");
}

async function readDailyUsage() {
  const codex = spawn("codex", ["app-server", "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  const messages = createInterface({ input: codex.stdout });
  const send = (message) => codex.stdin.write(JSON.stringify(message) + "\n");
  const timeout = setTimeout(() => codex.kill(), 20_000);
  codex.on("error", () => messages.close());
  codex.stdin.on("error", () => messages.close());

  try {
    send({
      id: 0,
      method: "initialize",
      params: { clientInfo: { name: "portfolio_usage", title: "Portfolio Usage", version: "0.1.0" } },
    });

    for await (const line of messages) {
      const message = JSON.parse(line);
      if (message.id === 0 && message.result) {
        send({ method: "initialized" });
        send({ id: 1, method: "account/usage/read" });
      } else if (message.id === 1 && Array.isArray(message.result?.dailyUsageBuckets)) {
        return message.result.dailyUsageBuckets;
      } else if (message.id === 0 || message.id === 1) {
        throw new Error("Codex could not return daily usage. Check that the CLI is signed into ChatGPT.");
      }
    }
    throw new Error("The Codex usage request ended before returning daily usage.");
  } finally {
    clearTimeout(timeout);
    messages.close();
    codex.kill();
  }
}

const now = new Date();
const asOf = now.toISOString().slice(0, 10);
const updatedOn = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeZone: "America/New_York",
}).format(now);
const buckets = await readDailyUsage();
const days = buckets
  .filter(({ startDate, tokens }) => (
    typeof startDate === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(startDate)
    && startDate <= asOf
    && Number.isSafeInteger(tokens)
    && tokens >= 0
  ))
  .sort((a, b) => a.startDate.localeCompare(b.startDate))
  .slice(-maxTokenActivityDays)
  .map(({ startDate, tokens }) => ({ date: startDate, tokens }));

const snapshot = parseTokenActivitySnapshot({ asOf, updatedOn, days });
if (!snapshot) throw new Error("Codex returned no valid daily totals. The previous snapshot was kept.");

if (publish) {
  const response = await fetch(syncUrl, {
    method: "PUT",
    headers: { Authorization: "Bearer " + syncKey, "Content-Type": "application/json" },
    body: JSON.stringify(snapshot.days),
    signal: AbortSignal.timeout(10_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Token activity upload failed (HTTP " + response.status + ").");
  console.log("Synced " + snapshot.days.length + " daily totals to Netlify.");
} else {
  await writeFile(output, JSON.stringify(snapshot, null, 2) + "\n");
  console.log("Updated the homepage snapshot with " + snapshot.days.length + " daily totals.");
}

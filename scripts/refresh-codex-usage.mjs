import { spawn } from "node:child_process";
import { rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { createInterface } from "node:readline";

import {
  isTokenActivityDate, maxTokenActivityDays, parseTokenActivitySnapshot, tokenActivityEasternDate,
} from "../src/data/tokenActivity.mjs";
import { readClaudeDailyTotals, readCodexDailyTotals } from "./read-token-activity-logs.mjs";

const output = new URL("../src/data/tokenUsage.json", import.meta.url);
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
const updatedOn = tokenActivityEasternDate(now);
const claudeHome = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
const [buckets, claudeDays] = await Promise.all([
  readDailyUsage(),
  readClaudeDailyTotals(join(claudeHome, "projects"), now),
]);
const codexTotals = new Map();
for (const { startDate, tokens } of buckets) {
  if (isTokenActivityDate(startDate) && startDate < updatedOn && Number.isSafeInteger(tokens) && tokens >= 0) {
    codexTotals.set(startDate, tokens);
  }
}
if (!codexTotals.size) throw new Error("Usage data did not pass validation. The previous snapshot was kept.");

const earliestOfficial = [...codexTotals.keys()].sort()[0];
const today = new Date(updatedOn + "T00:00:00Z");
const firstDay = new Date(today);
firstDay.setUTCDate(firstDay.getUTCDate() - maxTokenActivityDays);
const firstOfficialDay = new Date(earliestOfficial + "T00:00:00Z");
const missingDates = new Set();
for (const day = new Date(Math.max(firstDay, firstOfficialDay)); day < today; day.setUTCDate(day.getUTCDate() + 1)) {
  const date = day.toISOString().slice(0, 10);
  if (!codexTotals.has(date)) missingDates.add(date);
}

const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
const localTotals = await readCodexDailyTotals(codexHome, missingDates);
for (const [date, tokens] of localTotals) codexTotals.set(date, tokens);
const days = [...codexTotals]
  .sort(([left], [right]) => left.localeCompare(right))
  .slice(-maxTokenActivityDays)
  .map(([date, tokens]) => ({ date, tokens }));

const snapshot = parseTokenActivitySnapshot({ asOf, updatedOn, days, claude: { days: claudeDays } });
if (!snapshot) throw new Error("Usage data did not pass validation. The previous snapshot was kept.");

if (publish) {
  const response = await fetch(syncUrl, {
    method: "PUT",
    headers: { Authorization: "Bearer " + syncKey, "Content-Type": "application/json" },
    body: JSON.stringify({ days: snapshot.days, claude: { days: snapshot.claude.days } }),
    signal: AbortSignal.timeout(10_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Token activity upload failed (HTTP " + response.status + ").");
  console.log("Synced daily token totals to Netlify.");
} else {
  const pendingOutput = new URL("./tokenUsage." + process.pid + ".tmp", output);
  await writeFile(pendingOutput, JSON.stringify(snapshot, null, 2) + "\n");
  await rename(pendingOutput, output);
  console.log("Updated the bundled daily token totals.");
}

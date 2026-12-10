import { spawn } from "node:child_process";
import { rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { createInterface } from "node:readline";

import { maxTokenActivityDays, parseTokenActivitySnapshot, tokenActivityEasternDate } from "../src/data/tokenActivity.mjs";
import { readClaudeActivity, readCodexQuota } from "./read-token-activity-logs.mjs";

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
const codexHome = process.env.CODEX_HOME || join(homedir(), ".codex");
const claudeHome = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
const [buckets, quota, claude] = await Promise.all([
  readDailyUsage(),
  readCodexQuota(join(codexHome, "sessions"), now),
  readClaudeActivity(join(claudeHome, "projects"), now),
]);
const days = buckets
  .filter(({ startDate, tokens }) => (
    typeof startDate === "string"
    && /^\d{4}-\d{2}-\d{2}$/.test(startDate)
    && startDate < updatedOn
    && Number.isSafeInteger(tokens)
    && tokens >= 0
  ))
  .sort((a, b) => a.startDate.localeCompare(b.startDate))
  .slice(-maxTokenActivityDays)
  .map(({ startDate, tokens }) => ({ date: startDate, tokens }));

const snapshot = parseTokenActivitySnapshot({ asOf, updatedOn, days, capturedAt: now.toISOString(), quota, claude });
if (!snapshot) throw new Error("Usage data did not pass validation. The previous snapshot was kept.");

const summary = days.length + " Codex days and " + claude.days.length + " Claude Code days.";

if (publish) {
  const response = await fetch(syncUrl, {
    method: "PUT",
    headers: { Authorization: "Bearer " + syncKey, "Content-Type": "application/json" },
    body: JSON.stringify(snapshot),
    signal: AbortSignal.timeout(10_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Token activity upload failed (HTTP " + response.status + ").");
  console.log("Synced usage to Netlify with " + summary);
} else {
  const pendingOutput = new URL("./tokenUsage." + process.pid + ".tmp", output);
  await writeFile(pendingOutput, JSON.stringify(snapshot, null, 2) + "\n");
  await rename(pendingOutput, output);
  console.log("Updated the homepage snapshot with " + summary);
}

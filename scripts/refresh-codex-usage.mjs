import { spawn } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";

const output = new URL("../src/data/codexUsage.json", import.meta.url);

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
  .slice(-140)
  .map(({ startDate, tokens }) => ({ date: startDate, tokens }));

if (!days.length) throw new Error("Codex returned no valid daily totals. The previous snapshot was kept.");
await writeFile(output, JSON.stringify({ asOf, updatedOn, days }, null, 2) + "\n");
console.log(`Updated the homepage snapshot with ${days.length} daily totals.`);

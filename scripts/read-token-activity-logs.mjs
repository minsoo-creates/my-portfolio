import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";

import { maxTokenActivityDays, tokenActivityEasternDate } from "../src/data/tokenActivity.mjs";

async function* logFiles(directory, matches) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* logFiles(path, matches);
    else if (entry.isFile() && matches(entry.name)) yield path;
  }
}

async function* logEntries(path, markers) {
  const lines = createInterface({ input: createReadStream(path), crlfDelay: Infinity });
  for await (const line of lines) {
    if (!markers.every((marker) => line.includes(marker))) continue;
    try {
      yield JSON.parse(line);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      // The process writing a log can still be appending its final line.
    }
  }
}

export async function readClaudeDailyTotals(root, now) {
  const requests = new Map();
  for await (const path of logFiles(root, (name) => name.endsWith(".jsonl"))) {
    for await (const row of logEntries(path, ['"assistant"', '"usage"'])) {
      const usage = row?.message?.usage;
      if (row?.type !== "assistant" || !usage || typeof row.message.id !== "string") continue;
      const time = Date.parse(row.timestamp);
      if (!Number.isFinite(time) || time > now.getTime()) continue;

      const parts = [usage.input_tokens, usage.output_tokens, usage.cache_creation_input_tokens,
        usage.cache_read_input_tokens].filter((count) => Number.isSafeInteger(count) && count >= 0);
      const tokens = parts.reduce((sum, count) => sum + count, 0);
      if (!parts.length || !Number.isSafeInteger(tokens)) continue;

      const key = JSON.stringify([row.message.id, row.requestId ?? null]);
      const previous = requests.get(key);
      // Streamed copies can contain partial usage. Keep the most complete count once.
      requests.set(key, {
        time: Math.min(previous?.time ?? time, time),
        tokens: Math.max(previous?.tokens ?? 0, tokens),
      });
    }
  }

  const firstDay = new Date(tokenActivityEasternDate(now) + "T00:00:00Z");
  firstDay.setUTCDate(firstDay.getUTCDate() - maxTokenActivityDays + 1);
  const firstDate = firstDay.toISOString().slice(0, 10);
  const days = new Map();
  for (const { time, tokens } of requests.values()) {
    const date = tokenActivityEasternDate(new Date(time));
    if (date < firstDate) continue;
    days.set(date, (days.get(date) ?? 0) + tokens);
  }

  return [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, tokens]) => ({ date, tokens }));
}

import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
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

export async function readCodexDailyTotals(root, dates) {
  if (!dates.size) return new Map();

  const earliest = [...dates].sort()[0];
  // Eastern midnight is later than UTC midnight. This cutoff keeps files that
  // could contain activity on the first missing day, including older sessions.
  const cutoff = Date.parse(earliest + "T00:00:00Z");
  const totals = new Map();
  const seenEvents = new Set();
  for (const folder of ["sessions", "archived_sessions"]) {
    const directory = join(root, folder);
    for await (const path of logFiles(directory, (name) => /^rollout-.*\.jsonl$/.test(name))) {
      try {
        if ((await stat(path)).mtimeMs < cutoff) continue;
        let previousTotal = null;
        for await (const row of logEntries(path, ['"token_count"', '"total_token_usage"'])) {
          if (row?.type !== "event_msg" || row.payload?.type !== "token_count") continue;
          const time = Date.parse(row.timestamp);
          const info = row.payload.info;
          const total = info?.total_token_usage?.total_tokens;
          const last = info?.last_token_usage?.total_tokens;
          if (!Number.isFinite(time) || !Number.isSafeInteger(total) || total < 0) continue;
          if (previousTotal !== null && total <= previousTotal) continue;

          // A resumed rollout can start with tokens from earlier turns.
          const firstIncrement = Number.isSafeInteger(last) && last >= 0 ? Math.min(last, total) : total;
          const increment = previousTotal === null ? firstIncrement : total - previousTotal;
          previousTotal = total;
          if (!increment) continue;

          const date = tokenActivityEasternDate(new Date(time));
          if (!dates.has(date)) continue;
          // Archived copies and forked logs can contain the original event.
          const eventKey = JSON.stringify([time, total, last ?? null]);
          if (seenEvents.has(eventKey)) continue;
          seenEvents.add(eventKey);
          totals.set(date, (totals.get(date) ?? 0) + increment);
        }
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        // An active rollout may move to the archive while files are scanned.
      }
    }
  }
  return totals;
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

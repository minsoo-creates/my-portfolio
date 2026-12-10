import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";

import {
  claudeActivityHours, isClaudeModel, maxTokenActivityDays, tokenActivityEasternDate,
} from "../src/data/tokenActivity.mjs";

const hourMs = 3_600_000;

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

function quotaWindow(entry) {
  if (!Number.isSafeInteger(entry?.window_minutes) || entry.window_minutes <= 0 || entry.window_minutes > 44_640 ||
      !Number.isFinite(entry.used_percent) || entry.used_percent < 0 || entry.used_percent > 100) return null;
  const resetsAt = Number.isFinite(entry.resets_at) ? new Date(entry.resets_at * 1000) : null;
  return {
    minutes: entry.window_minutes,
    usedPercent: entry.used_percent,
    resetsAt: resetsAt && Number.isFinite(resetsAt.getTime()) ? resetsAt.toISOString() : null,
  };
}

export async function readCodexQuota(root, now) {
  const logs = [];
  for await (const path of logFiles(root, (name) => /^rollout-.*\.jsonl$/.test(name))) {
    logs.push({ path, modifiedAt: (await stat(path)).mtimeMs });
  }
  logs.sort((a, b) => b.modifiedAt - a.modifiedAt);

  let latest = null;
  let observed = 0;
  for (const { path, modifiedAt } of logs) {
    // Older files cannot contain a newer event than their last write.
    if (modifiedAt + 1000 < observed) break;
    for await (const row of logEntries(path, ['"token_count"', '"rate_limits"'])) {
      const limits = row?.payload?.rate_limits;
      if (row?.type !== "event_msg" || row.payload.type !== "token_count" ||
          !limits || (limits.limit_id && limits.limit_id !== "codex")) continue;

      const time = Date.parse(row.timestamp);
      if (!Number.isFinite(time) || time <= observed || time > now.getTime()) continue;

      const windows = new Map();
      for (const entry of [limits.primary, limits.secondary]) {
        const window = quotaWindow(entry);
        if (window) windows.set(window.minutes, window);
      }
      if (!windows.size) continue;

      observed = time;
      latest = {
        observedAt: new Date(time).toISOString(),
        plan: limits.plan_type ?? null,
        windows: [...windows.values()],
      };
    }
  }
  return latest;
}

export async function readClaudeActivity(root, now) {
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
        model: isClaudeModel(row.message.model) ? row.message.model : previous?.model,
      });
    }
  }

  if (!requests.size) return { days: [], models: [], recent: null };

  const firstDay = new Date(tokenActivityEasternDate(now) + "T00:00:00Z");
  firstDay.setUTCDate(firstDay.getUTCDate() - maxTokenActivityDays + 1);
  const firstDate = firstDay.toISOString().slice(0, 10);
  const days = new Map();
  const models = new Map();
  const recent = Object.fromEntries(claudeActivityHours.map((hours) => [hours, 0]));
  for (const { time, tokens, model } of requests.values()) {
    const date = tokenActivityEasternDate(new Date(time));
    if (date < firstDate) continue;
    days.set(date, (days.get(date) ?? 0) + tokens);
    if (model) models.set(model, (models.get(model) ?? 0) + tokens);
    for (const hours of claudeActivityHours) {
      if (time > now.getTime() - hours * hourMs) recent[hours] += tokens;
    }
  }

  return {
    days: [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, tokens]) => ({ date, tokens })),
    models: [...models].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([model]) => model),
    recent: days.size ? recent : null,
  };
}

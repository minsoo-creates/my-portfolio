export const maxTokenActivityDays = 366;
export const claudeActivityHours = [5, 168];

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const timestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const easternDateFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short", timeZone: "America/New_York",
});

export const codexPlanLabels = Object.freeze({
  free: "Free", go: "Go", plus: "Plus", pro: "Pro", prolite: "Pro Lite",
  team: "Team", business: "Business", enterprise: "Enterprise", edu: "Edu",
});

export function tokenActivityEasternDate(date) {
  return easternDateFormat.format(date);
}

export function isTokenActivityDate(value) {
  if (typeof value !== "string" || !dayPattern.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTimestamp(value) {
  if (typeof value !== "string" || !timestampPattern.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
}

function isTokenCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isClaudeModel(value) {
  return typeof value === "string" && /^claude-(?:opus|sonnet|haiku|\d{1,2})(?:-[a-z0-9]{1,12}){1,5}$/.test(value);
}

export function parseTokenActivityDays(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > maxTokenActivityDays) return null;
  const days = [];

  for (const item of value) {
    if (!isTokenActivityDate(item?.date) || !isTokenCount(item.tokens) ||
        (days.length && days.at(-1).date >= item.date)) return null;
    days.push({ date: item.date, tokens: item.tokens });
  }

  return days;
}

function parseCodexQuota(value, capturedAt) {
  if (!isTimestamp(value?.observedAt) || value.observedAt > capturedAt ||
      !Array.isArray(value.windows) || !value.windows.length || value.windows.length > 2) return null;

  const windows = [];
  for (const item of value.windows) {
    if (!Number.isSafeInteger(item?.minutes) || item.minutes <= 0 || item.minutes > 44_640 ||
        windows.some(({ minutes }) => minutes === item.minutes) ||
        !Number.isFinite(item.usedPercent) || item.usedPercent < 0 || item.usedPercent > 100 ||
        (item.resetsAt !== null && !isTimestamp(item.resetsAt))) return null;
    windows.push({ minutes: item.minutes, usedPercent: item.usedPercent, resetsAt: item.resetsAt });
  }

  return {
    observedAt: value.observedAt,
    plan: typeof value.plan === "string" && Object.hasOwn(codexPlanLabels, value.plan) ? value.plan : null,
    windows: windows.sort((a, b) => a.minutes - b.minutes),
  };
}

function parseClaudeActivity(value, updatedOn) {
  const days = Array.isArray(value?.days) && value.days.length === 0 ? [] : parseTokenActivityDays(value?.days);
  if (!days || days.at(-1)?.date > updatedOn || !Array.isArray(value.models) ||
      value.models.length > 12 || !value.models.every(isClaudeModel)) return null;

  const recent = value.recent;
  if (recent === null && days.length === 0) return { days, models: [], recent: null };
  if (!recent || !claudeActivityHours.every((hours) => isTokenCount(recent[hours])) ||
      recent[5] > recent[168]) return null;

  return { days, models: [...new Set(value.models)], recent: { 5: recent[5], 168: recent[168] } };
}

export function parseTokenActivitySnapshot(value) {
  const days = parseTokenActivityDays(value?.days);
  if (!days || !isTokenActivityDate(value.asOf) || !isTokenActivityDate(value.updatedOn) ||
      days.at(-1).date > value.asOf) return null;

  const dailySnapshot = { asOf: value.asOf, updatedOn: value.updatedOn, days };
  if (value.capturedAt === undefined) return dailySnapshot;
  if (!isTimestamp(value.capturedAt) || value.capturedAt.slice(0, 10) !== value.asOf ||
      tokenActivityEasternDate(new Date(value.capturedAt)) !== value.updatedOn) return null;

  const claude = parseClaudeActivity(value.claude, value.updatedOn);
  const quota = parseCodexQuota(value.quota, value.capturedAt);
  if (!claude || (value.quota !== null && !quota)) return null;
  return { ...dailySnapshot, capturedAt: value.capturedAt, quota, claude };
}

export const maxTokenActivityDays = 366;

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const easternDateFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short", timeZone: "America/New_York",
});

export function tokenActivityEasternDate(date) {
  return easternDateFormat.format(date);
}

export function isTokenActivityDate(value) {
  if (typeof value !== "string" || !dayPattern.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTokenCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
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

export function parseTokenActivitySnapshot(value) {
  const days = parseTokenActivityDays(value?.days);
  if (!days || !isTokenActivityDate(value.asOf) || !isTokenActivityDate(value.updatedOn) ||
      days.at(-1).date > value.asOf) return null;

  const snapshot = { asOf: value.asOf, updatedOn: value.updatedOn, days };
  if (value.claude === undefined) return snapshot;

  const rows = value.claude?.days;
  const claudeDays = Array.isArray(rows) && rows.length === 0 ? [] : parseTokenActivityDays(rows);
  if (!claudeDays || claudeDays.at(-1)?.date > value.updatedOn) return null;

  return { ...snapshot, claude: { days: claudeDays } };
}

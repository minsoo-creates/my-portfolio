export const maxTokenActivityDays = 366;

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

export function isTokenActivityDate(value) {
  if (typeof value !== "string" || !dayPattern.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseTokenActivityDays(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > maxTokenActivityDays) return null;
  const days = [];

  for (const item of value) {
    if (!isTokenActivityDate(item?.date) || !Number.isSafeInteger(item.tokens) || item.tokens < 0 ||
        (days.length && days.at(-1).date >= item.date)) return null;
    days.push({ date: item.date, tokens: item.tokens });
  }

  return days;
}

export function parseTokenActivitySnapshot(value) {
  const days = parseTokenActivityDays(value?.days);
  if (!days || !isTokenActivityDate(value.asOf) || !isTokenActivityDate(value.updatedOn) ||
      days.at(-1).date > value.asOf) return null;
  return { asOf: value.asOf, updatedOn: value.updatedOn, days };
}

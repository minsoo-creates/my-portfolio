const dateInEasternTime = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  timeZone: "America/New_York",
});
const birthDate = new Date("2003-03-14T00:00:00Z");
const millisecondsPerDay = 86_400_000;

function calendarDateAfterMonths(date, months) {
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return first;
}

export function daysAliveAt(now = new Date()) {
  const localDate = Object.fromEntries(dateInEasternTime.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = new Date(Date.UTC(Number(localDate.year), Number(localDate.month) - 1, Number(localDate.day)));
  let months = (today.getUTCFullYear() - birthDate.getUTCFullYear()) * 12 +
    today.getUTCMonth() - birthDate.getUTCMonth();
  if (calendarDateAfterMonths(birthDate, months) > today) months -= 1;

  return {
    totalDays: (today - birthDate) / millisecondsPerDay,
    years: Math.floor(months / 12),
    months: months % 12,
    days: (today - calendarDateAfterMonths(birthDate, months)) / millisecondsPerDay,
  };
}

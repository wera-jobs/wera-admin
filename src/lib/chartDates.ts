// Dates on chart axes and in their tooltips.

const DAY = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
const DAY_LONG = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const RUN = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const RUN_LONG = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** A day ("2026-12-04", the API's UTC days) or a run's start (a timestamp, in local time). */
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Axis labels: "Dec 4" for a day, "Dec 9, 08:00" for a run. */
export function shortDay(s: string): string {
  return isDay(s) ? DAY.format(new Date(`${s}T00:00:00Z`)) : RUN.format(new Date(s));
}

/** Tooltip headings: "Fri, Dec 4", or "Wed, Dec 9, 8:00 AM" for a run. */
export function longDate(s: string): string {
  if (isDay(s)) return DAY_LONG.format(new Date(`${s}T00:00:00Z`));
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : RUN_LONG.format(d);
}

const RUN_DAY = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const RUN_TIME = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** A run's start as two short lines for a narrow axis: ["Oct 9", "05:33"]. */
export function runLines(s: string): [string, string] {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? [s, ''] : [RUN_DAY.format(d), RUN_TIME.format(d)];
}

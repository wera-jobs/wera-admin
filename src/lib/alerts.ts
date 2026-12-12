import type { AdminAlert, AlertLevel } from '../api/types';

const RANK: Record<AlertLevel, number> = { urgent: 0, normal: 1, info: 2 };

const time = (iso: string | null) => (iso ? Date.parse(iso) : -Infinity);
const latest = (values: (string | null)[]) => values.reduce<string | null>((a, b) => (b && time(b) > time(a) ? b : a), null);

/**
 * Alerts as a person reads them: the most urgent first, newest first within
 * a level. The server raises one alert per problem report (each new one
 * reaches the phone); more than one read as a single row that links to
 * Reports, so they do not bury the rest.
 */
export function summarizeAlerts(alerts: AdminAlert[]): AdminAlert[] {
  const reports = alerts.filter((a) => a.key.startsWith('report:'));
  const rest = reports.length > 1 ? alerts.filter((a) => !a.key.startsWith('report:')) : [...alerts];
  if (reports.length > 1) {
    rest.push({
      id: -1,
      key: 'reports',
      level: reports.some((r) => r.level === 'urgent') ? 'urgent' : 'normal',
      title: reports.every((r) => r.resolved_at) ? `${reports.length} problem reports` : `${reports.length} new problem reports`,
      detail: '',
      link: '/reports',
      opened_at: latest(reports.map((r) => r.opened_at)) ?? reports[0].opened_at,
      seen_at: latest(reports.map((r) => r.seen_at)) ?? reports[0].seen_at,
      resolved_at: reports.every((r) => r.resolved_at) ? latest(reports.map((r) => r.resolved_at)) : null,
    });
  }
  return rest.sort((a, b) => RANK[a.level] - RANK[b.level] || time(b.opened_at) - time(a.opened_at) || a.key.localeCompare(b.key, undefined, { numeric: true }));
}

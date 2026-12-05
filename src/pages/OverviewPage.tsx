import { Link } from 'react-router-dom';
import { AlertOctagon, AlertTriangle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useOverview } from '../api/admin';
import { errorMessage } from '../api/client';
import { Card, PageHeader } from '../components/Page';
import { RunNowButton } from '../components/RunNowButton';
import { RunStatus } from '../components/RunStatus';
import { ErrorState, SkeletonRows } from '../components/States';
import { StatTile } from '../components/StatTile';
import type { AlertLevel } from '../api/types';
import { money, relTime } from '../lib/format';
import { spendPercent } from '../lib/spend';

/** The state of the whole service, and what needs an admin's attention. */
export default function OverviewPage() {
  const q = useOverview();
  if (q.isLoading) return <><PageHeader title="Overview" /><SkeletonRows rows={6} /></>;
  if (!q.data) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;
  const { overview: o, monthly_cap_usd: cap, email_enabled: emailOn } = q.data;
  const spendPct = spendPercent(o.month_spend_usd, cap);

  // The server's checks (wera-admin#82) when it runs them; the overview's
  // own counts otherwise, and for reports older than the alerts cover.
  type Item = { key: string; level: AlertLevel; text: string; detail?: string; to: string; since?: string };
  const attention: Item[] = [];
  const alerts = q.data.alerts;
  if (alerts) {
    for (const a of alerts) attention.push({ key: a.key, level: a.level, text: a.title, detail: a.detail, to: a.link, since: a.opened_at });
    const reportAlerts = alerts.filter((a) => a.key.startsWith('report:')).length;
    const older = (o.reports_open ?? 0) - reportAlerts;
    if (older > 0) attention.push({ key: 'reports-older', level: 'info', text: `${older} older problem report${older === 1 ? '' : 's'} to read`, to: '/reports' });
  } else {
    if (o.last_run_status === 'failed') attention.push({ key: 'run', level: 'normal', text: 'The last pipeline run failed', to: '/runs' });
    if (o.companies_failing > 0) attention.push({ key: 'companies', level: 'info', text: `${o.companies_failing} compan${o.companies_failing === 1 ? 'y' : 'ies'} failed their last fetch`, to: '/companies' });
    if (o.content_hidden > 0) attention.push({ key: 'content', level: 'info', text: `${o.content_hidden} post${o.content_hidden === 1 ? '' : 's'} or comment${o.content_hidden === 1 ? '' : 's'} hidden by moderation`, to: '/content' });
    if (o.reports_open) attention.push({ key: 'reports', level: 'normal', text: `${o.reports_open} problem report${o.reports_open === 1 ? '' : 's'} from the extension to read`, to: '/reports' });
    if (o.email_failed_7d > 0) attention.push({ key: 'email', level: 'normal', text: `${o.email_failed_7d} email${o.email_failed_7d === 1 ? '' : 's'} failed this week`, to: '/email' });
  }
  // Spend near or at the cap has its own banner on every page (SpendBanner).

  return (
    <div className="space-y-5">
      <PageHeader title="Overview" hint="Accounts, jobs, AI spend and the pipeline at a glance. Refreshes every 30 seconds." actions={q.data.run_trigger && <RunNowButton />} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="Users" value={o.users} sub={`${o.users_with_profile} with a profile · ${o.admins} admin${o.admins === 1 ? '' : 's'}`} />
        <StatTile label="Active this week" value={o.active_7d} sub={`${o.signups_7d} new this week`} />
        <StatTile label="Open jobs" value={o.jobs_open} sub={`${o.jobs_new_24h.toLocaleString()} new in 24 h · ${o.jobs_added_open} added by users`} />
        <StatTile label="Waiting for a score" value={o.pending_scores} sub="matches across all users" />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card title="AI spend this month">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-2xl font-semibold text-text">{money(o.month_spend_usd)}</span>
            {cap > 0 && <span className="text-xs text-muted">of {money(cap)} cap</span>}
          </div>
          {cap > 0 && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(spendPct)} aria-label="Spend against the monthly cap">
              <div className={spendPct >= 90 ? 'h-full bg-bad' : spendPct >= 80 ? 'h-full bg-warn' : 'h-full bg-accent'} style={{ width: `${spendPct}%` }} />
            </div>
          )}
          <Link to="/usage" className="mt-3 inline-flex items-center gap-1 text-xs text-accent hover:underline">By user and day <ArrowRight className="size-3" /></Link>
        </Card>
        <Card title="Pipeline">
          <div className="flex items-center gap-2 text-sm">
            {o.last_run_at ? <><RunStatus status={o.last_run_status} /><span className="text-muted">last run {relTime(o.last_run_at)}</span></> : <span className="text-muted">No runs yet</span>}
          </div>
          <p className="mt-2 text-xs text-muted">
            {o.companies_enabled} companies watched{o.companies_failing > 0 && <>, <span className="text-bad">{o.companies_failing} failing</span></>}.
          </p>
          <Link to="/runs" className="mt-3 inline-flex items-center gap-1 text-xs text-accent hover:underline">All runs <ArrowRight className="size-3" /></Link>
        </Card>
        <Card title="Email">
          <p className="text-sm text-text">{emailOn ? 'Sending' : 'Off'}</p>
          <p className="mt-2 text-xs text-muted">{o.email_queued} queued · {o.email_failed_7d} failed this week</p>
          <Link to="/email" className="mt-3 inline-flex items-center gap-1 text-xs text-accent hover:underline">Outbox and templates <ArrowRight className="size-3" /></Link>
        </Card>
      </div>

      <Card title="Needs attention">
        {attention.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-good"><CheckCircle2 className="size-4" /> Nothing right now.</p>
        ) : (
          <ul className="divide-y divide-border">
            {attention.map((a) => {
              const body = (
                <>
                  <LevelIcon level={a.level} />
                  <span className="min-w-0 flex-1">
                    <span className="block">{a.text}</span>
                    {a.detail && <span className="block text-xs text-muted">{a.detail}</span>}
                  </span>
                  {a.since && <span className="shrink-0 text-[11px] text-faint">{relTime(a.since)}</span>}
                </>
              );
              return (
                <li key={a.key}>
                  {a.to ? (
                    <Link to={a.to} className="flex items-start gap-2 py-2 text-sm text-text hover:text-accent">
                      {body} <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-faint" />
                    </Link>
                  ) : (
                    <div className="flex items-start gap-2 py-2 text-sm text-text">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

const LEVEL_LABEL: Record<AlertLevel, string> = { urgent: 'Urgent', normal: 'Needs a look', info: 'For information' };

function LevelIcon({ level }: { level: AlertLevel }) {
  const cls = 'mt-0.5 size-4 shrink-0';
  const label = LEVEL_LABEL[level];
  if (level === 'urgent') return <AlertOctagon className={`${cls} text-bad`} aria-label={label} />;
  if (level === 'normal') return <AlertTriangle className={`${cls} text-warn`} aria-label={label} />;
  return <Info className={`${cls} text-muted`} aria-label={label} />;
}

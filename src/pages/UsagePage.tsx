import { useUsage } from '../api/admin';
import { errorMessage } from '../api/client';
import { CostChart, TokensChart } from '../components/Charts';
import { Card, PageHeader, Th } from '../components/Page';
import { ErrorState, Skeleton } from '../components/States';
import { StatTile } from '../components/StatTile';
import { compact, money, moneyExact, pct } from '../lib/format';

/** What the AI costs: per day, in total, and per user this month. */
export default function UsagePage() {
  const usage = useUsage();
  const t = usage.data?.totals;
  // Oldest day first, so the charts and the sparkline read left to right.
  const perDay = [...(usage.data?.per_day ?? [])].sort((a, b) => a.day.localeCompare(b.day));
  const all = usage.data?.users ?? [];
  // Only who spent something; the rest are one line under the table.
  const users = all.filter((u) => u.month_spend_usd > 0).sort((a, b) => b.month_spend_usd - a.month_spend_usd);
  const idle = all.length - users.length;
  const spark = perDay.map((d) => d.cost_usd);
  return (
    <div className="space-y-4">
      <PageHeader title="AI usage" hint="Tokens and cost of scoring, letters, resumes and drafts since launch, and per day over the last 30 days with any. Cached input is billed at a fraction of the price." />
      {usage.isLoadingError ? (
        <ErrorState message={errorMessage(usage.error)} onRetry={() => void usage.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Cost, all time" value={money(t?.cost_usd)} spark={spark} />
            <StatTile label="Fit analyses, all time" value={t ? compact(t.analyses) : '—'} />
            <StatTile label="Tokens in / out, all time" value={t ? `${compact(t.prompt_tokens)} / ${compact(t.completion_tokens)}` : '—'} />
            <StatTile label="Cache hit, all time" value={pct(t?.cached_percent)} />
          </div>
          <div className="grid gap-3 xl:grid-cols-2">
            <Card title="Cost per day">{usage.isLoading ? <Skeleton className="h-56 w-full" /> : <CostChart data={perDay} />}</Card>
            <Card title="Tokens per day">{usage.isLoading ? <Skeleton className="h-56 w-full" /> : <TokensChart data={perDay} />}</Card>
          </div>
          <Card title="Spend by user this month">
            <div className="overflow-x-auto">
              <table className="w-full min-w-max text-xs">
                <thead className="border-b border-border"><tr><Th>User</Th><Th className="text-right">Spent</Th><Th className="text-right">Budget</Th><Th className="text-right">Used</Th></tr></thead>
                <tbody className="font-mono">
                  {users.map((u) => {
                    const off = !(u.monthly_budget_usd > 0);
                    const used = off ? 0 : (u.month_spend_usd / u.monthly_budget_usd) * 100;
                    return (
                      <tr key={u.id} className="border-b border-border/50">
                        <td className="py-2 pr-3 font-sans text-text">{u.name || u.email}</td>
                        <td className="py-2 pr-3 text-right text-text" title={moneyExact(u.month_spend_usd)}>{money(u.month_spend_usd)}</td>
                        <td className="py-2 pr-3 text-right text-muted">{off ? 'AI off' : money(u.monthly_budget_usd)}</td>
                        <td className={used >= 100 ? 'py-2 pr-3 text-right text-bad' : 'py-2 pr-3 text-right text-muted'}>{off ? '—' : pct(used, 0)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {users.length === 0 && <p className="py-4 text-center text-xs text-faint">Nobody has spent anything this month.</p>}
            {idle > 0 && users.length > 0 && (
              <p className="mt-3 text-xs text-muted">{idle.toLocaleString()} other {idle === 1 ? 'user has' : 'users have'} spent nothing this month.</p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

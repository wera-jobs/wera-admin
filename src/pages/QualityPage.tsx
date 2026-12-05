// Autofill quality from real use: of the fields Wera filled, how many the
// person left as they were (accuracy), and how many of the fields it read it
// filled (coverage), by applicant system and by what the field asks. The
// extension reports purposes only, never values.
import { useState } from 'react';
import clsx from 'clsx';
import { useAutofillQuality, useLiveTests, type QualityRow } from '../api/admin';
import { errorMessage } from '../api/client';
import { Card, PageHeader, Th } from '../components/Page';
import { EmptyState, ErrorState, Skeleton } from '../components/States';
import { pct } from '../lib/format';

const tone = (acc: number, filled: number) => (filled === 0 ? 'text-faint' : acc < 0.8 ? 'text-bad' : acc < 0.95 ? 'text-warn' : 'text-good');

function Rows({ rows, first }: { rows: QualityRow[]; first: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-xs">
        <thead className="border-b border-border">
          <tr><Th>{first}</Th><Th className="text-right">Fields</Th><Th className="text-right">Filled</Th><Th className="text-right">Changed</Th><Th className="text-right">Accuracy</Th><Th className="text-right">Coverage</Th></tr>
        </thead>
        <tbody className="font-mono">
          {rows.map((r) => (
            <tr key={`${r.system}|${r.purpose}`} className="border-b border-border/50">
              <td className="py-2 pr-3 font-sans text-text">{first === 'System' ? r.system : `${r.purpose} · ${r.system}`}</td>
              <td className="py-2 pr-3 text-right text-muted">{r.fields}</td>
              <td className="py-2 pr-3 text-right text-muted">{r.filled}</td>
              <td className="py-2 pr-3 text-right text-muted">{r.changed}</td>
              <td className={clsx('py-2 pr-3 text-right', tone(r.accuracy, r.filled))}>{r.filled ? pct(r.accuracy * 100, 0) : '—'}</td>
              <td className="py-2 pr-3 text-right text-muted">{pct(r.coverage * 100, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The nightly live test: each system's score (required fields filled) for the last two weeks, newest first. */
function LiveTests() {
  const q = useLiveTests();
  if (q.isError) return <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />;
  if (q.isLoading) return <Skeleton className="h-32 w-full" />;
  const results = q.data?.results ?? [];
  if (!results.length) return <p className="text-xs text-faint">No nights yet. The live test runs at 04:15 on the server (deploy/live-test).</p>;
  const nights = [...new Set(results.map((r) => r.ran_on))];
  const systems = [...new Set(results.map((r) => r.system))].sort();
  const at = (sys: string, night: string) => results.find((r) => r.system === sys && r.ran_on === night);
  return (
    <div className="space-y-3">
      {q.data!.drops.map((d) => (
        <p key={d.system} role="alert" className="rounded-md border border-bad/40 bg-bad/10 px-3 py-2 text-xs text-bad">
          {d.system} dropped to {d.latest} from an average of {d.before} over the nights before.
        </p>
      ))}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="border-b border-border"><tr><Th>System</Th>{nights.map((n) => <Th key={n} className="text-right">{n.slice(5)}</Th>)}</tr></thead>
          <tbody className="font-mono">
            {systems.map((sys) => (
              <tr key={sys} className="border-b border-border/50">
                <td className="py-2 pr-3 font-sans text-text">{sys}</td>
                {nights.map((n) => {
                  const r = at(sys, n);
                  return (
                    <td key={n} className={clsx('py-2 pr-3 text-right', r ? tone(r.score / 100, r.required) : 'text-faint')}
                      title={r ? `${r.postings} postings, ${r.failed} failed, ${r.required_filled} of ${r.required} required fields filled` : undefined}>
                      {r ? r.score : '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function QualityPage() {
  const [days, setDays] = useState(30);
  const q = useAutofillQuality(days);
  const rows = q.data?.rows ?? [];
  const systems = rows.filter((r) => r.purpose === '');
  const worst = rows.filter((r) => r.purpose !== '' && r.filled > 0).slice(0, 40);
  return (
    <div className="space-y-4">
      <PageHeader title="Autofill quality"
        hint="Of the fields Wera filled, the share people left as filled (accuracy), and of the fields it read, the share it filled (coverage). Reported per page when people move on or submit; purposes only, never what they typed."
        actions={(
          <select aria-label="Period" value={days} onChange={(e) => setDays(Number(e.target.value))} className="rounded-md border border-border bg-surface px-2 py-1 text-xs">
            {[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}
          </select>
        )} />
      <Card title="Nightly live test">
        <LiveTests />
      </Card>
      {q.isError ? <ErrorState message={errorMessage(q.error)} onRetry={() => void q.refetch()} />
        : q.isLoading ? <Skeleton className="h-64 w-full" />
        : !rows.length ? <EmptyState title="No reports yet" hint="They arrive as people move autofilled pages on or submit them, from extension 0.22." />
        : (
          <>
            <Card title="By applicant system">
              <Rows rows={[...systems].sort((a, b) => b.fields - a.fields)} first="System" />
            </Card>
            <Card title="Worst fields first">
              <Rows rows={worst} first="Field" />
            </Card>
          </>
        )}
    </div>
  );
}

import { useState } from 'react';
import { Search } from 'lucide-react';
import clsx from 'clsx';
import { useCompanies, useIndustryNames, useWantedCompanies } from '../api/admin';
import type { WantedCompany } from '../api/types';
import { errorMessage } from '../api/client';
import { Badge } from '../components/Badge';
import { BUTTON, Card, PageHeader, Th } from '../components/Page';
import { ErrorState, Skeleton } from '../components/States';
import { absTime, relTime } from '../lib/format';
import { usePhone } from '../lib/usePhone';

const PAGE = 100;

/** Every watched company and how its last fetch went, failures first. */
export default function CompaniesPage() {
  const phone = usePhone();
  const companies = useCompanies();
  const industry = useIndustryNames();
  const [q, setQ] = useState('');
  const [failingOnly, setFailingOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const all = companies.data?.companies ?? [];
  const failing = all.filter((c) => c.enabled && c.last_fetch_ok === false);
  const needle = q.trim().toLowerCase();
  const rows = (failingOnly ? failing : all)
    .filter((c) => !needle || [c.name, c.ats, c.industry, industry(c.industry)].some((v) => v.toLowerCase().includes(needle)))
    .sort((a, b) => Number(b.last_fetch_ok === false) - Number(a.last_fetch_ok === false) || b.jobs_open - a.jobs_open);

  return (
    <div className="space-y-4">
      <PageHeader title="Companies" hint={`${all.length.toLocaleString()} companies from config/companies.yaml; ${failing.length} failed their last fetch. The list itself is edited in the API repository.`} />
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} placeholder="Search companies" title="By name, job board or industry" aria-label="Search companies by name, job board or industry"
            className="w-full rounded-lg border border-border bg-surface py-2 pr-3 pl-9 text-sm placeholder:text-faint focus:border-accent/60 focus:outline-none" />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={failingOnly} onChange={(e) => { setFailingOnly(e.target.checked); setShown(PAGE); }} className="accent-accent" />
          Only failing ({failing.length})
        </label>
      </div>
      {companies.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : companies.isLoadingError ? (
        <ErrorState message={errorMessage(companies.error)} onRetry={() => void companies.refetch()} />
      ) : (
        <Card>
          {phone && (
          <ul className="divide-y divide-border/60" aria-label="Companies">
            {rows.slice(0, shown).map((c) => (
              <li key={c.id} className="py-2.5">
                <span className="flex items-center gap-1.5">
                  <span className={clsx('inline-block size-1.5 shrink-0 rounded-full', c.last_fetch_ok === true ? 'bg-good' : c.last_fetch_ok === false ? 'bg-bad' : 'bg-faint')} />
                  <span className="truncate text-sm font-medium text-text">{c.name}</span>
                  {!c.enabled && <Badge variant="neutral">off</Badge>}
                  <span className="ml-auto shrink-0 font-mono text-xs text-text">{c.jobs_open.toLocaleString()}</span>
                </span>
                <span className="block text-[11px] text-muted">{c.ats} · {industry(c.industry)} · fetched {relTime(c.last_fetch_at)}</span>
                {c.last_fetch_error && <span className="block truncate text-[11px] text-bad" title={c.last_fetch_error}>{c.last_fetch_error}</span>}
              </li>
            ))}
          </ul>
          )}
          <div className="overflow-x-auto">
            {!phone && (
            <table className="w-full min-w-[680px] text-xs">
              <thead className="border-b border-border"><tr><Th>Name</Th><Th>Job board</Th><Th>Industry</Th><Th>Last fetch</Th><Th className="text-right">Open jobs</Th></tr></thead>
              <tbody>
                {rows.slice(0, shown).map((c) => (
                  <tr key={c.id} className="border-b border-border/50">
                    <td className="py-2 pr-3 font-medium text-text">
                      {c.name}
                      {!c.enabled && <Badge variant="neutral" className="ml-1.5" title="Not fetched: switched off in config/companies.yaml">off</Badge>}
                    </td>
                    <td className="py-2 pr-3 font-mono text-muted">{c.ats}</td>
                    <td className="py-2 pr-3 text-muted">{industry(c.industry)}</td>
                    <td className="py-2 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={clsx('inline-block size-1.5 rounded-full', c.last_fetch_ok === true ? 'bg-good' : c.last_fetch_ok === false ? 'bg-bad' : 'bg-faint')} />
                        <span className="text-muted" title={absTime(c.last_fetch_at)}>{relTime(c.last_fetch_at)}</span>
                      </span>
                      {c.last_fetch_error && <div className="mt-0.5 max-w-md truncate text-[11px] text-bad" title={c.last_fetch_error}>{c.last_fetch_error}</div>}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono text-text">{c.jobs_open.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
            {rows.length === 0 && <p className="py-6 text-center text-xs text-faint">No companies match.</p>}
            {shown < rows.length && (
              <button onClick={() => setShown((n) => n + PAGE)} className={`${BUTTON} mt-3`}>
                Show more ({rows.length - shown} left)
              </button>
            )}
          </div>
        </Card>
      )}
      <Wanted />
    </div>
  );
}

const WANTED_PAGE = 20;

/** Companies users added jobs from with no job board found yet. Wera
 * looks for each weekly; a person can add the board to companies.yaml. */
function Wanted() {
  const wanted = useWantedCompanies();
  const [shown, setShown] = useState(WANTED_PAGE);
  const list: WantedCompany[] = wanted.data?.companies ?? [];
  if (wanted.isLoading || list.length === 0) return null;
  return (
    <Card title={`Waiting for a job board (${list.length.toLocaleString()})`}>
      <p className="-mt-1 mb-2 max-w-2xl text-xs text-muted">
        Users added jobs from these companies, and Wera found no Greenhouse, Lever, Ashby, Workable or SmartRecruiters board listing those jobs.
        It looks again weekly. To track one now, add its board to config/companies.yaml.
      </p>
      <ul className="divide-y divide-border/60">
        {list.slice(0, shown).map((c) => (
          <li key={c.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2.5 text-xs">
            <span className="text-sm font-medium text-text">{c.name}</span>
            <span className="text-muted">{c.jobs} {c.jobs === 1 ? 'job' : 'jobs'} added{c.title ? `, latest "${c.title}"` : ''}</span>
            <span className="text-faint">asked {relTime(c.wanted_at)} · looked {c.checked_at ? relTime(c.checked_at) : 'not yet'}</span>
            {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="ml-auto truncate text-accent hover:underline">job page</a>}
          </li>
        ))}
      </ul>
      {shown < list.length && (
        <button onClick={() => setShown((n) => n + WANTED_PAGE * 5)} className={`${BUTTON} mt-3`}>
          Show more ({list.length - shown} left)
        </button>
      )}
    </Card>
  );
}

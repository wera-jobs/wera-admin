import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { audit, company, content, run, stubApi, usage } from '../test/fixtures';
import { renderAdmin, jsonBody } from '../test/render';

describe('RunsPage', () => {
  it("lists runs and shows a failed run's error, from the keyboard too", async () => {
    stubApi({ 'GET /api/admin/runs': () => ({ runs: [run({ id: 11, status: 'failed', error: 'fetch: context deadline exceeded' }), run()] }) });
    renderAdmin('/runs');
    expect(await screen.findByText('failed', undefined, { timeout: 5_000 })).toBeInTheDocument(); // the first test loads the page's code
    expect(screen.queryByText(/deadline exceeded/)).toBeNull();
    await userEvent.click(screen.getByText('failed'));
    expect(screen.getByText('fetch: context deadline exceeded')).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Hide the error' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByText(/deadline exceeded/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Show the error' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('reads long runs in hours, and refreshes every 5 seconds while one is running', async () => {
    const started = new Date(Date.now() - (2 * 3600 + 10 * 60) * 1000).toISOString();
    const api = stubApi({ 'GET /api/admin/runs': () => ({ runs: [
      run({ id: 12, status: 'running', started_at: started, finished_at: null }),
      run({ started_at: '2026-12-11T14:00:00Z', finished_at: '2026-12-11T19:24:12Z', status: 'partial' }),
    ] }) });
    renderAdmin('/runs');
    expect(await screen.findByText('5h 24m')).toBeInTheDocument(); // not "324m 12s"
    expect(screen.getByText('2h 10m so far')).toBeInTheDocument();
    const runCalls = () => api.mock.calls.filter(([u]) => (u instanceof Request ? u.url : u.toString()).includes('/api/admin/runs')).length;
    const before = runCalls();
    await waitFor(() => expect(runCalls()).toBeGreaterThan(before), { timeout: 7_000 });
  }, 10_000);
});

describe('UsagePage', () => {
  it('shows totals and flags users past their budget', async () => {
    stubApi();
    renderAdmin('/usage');
    expect(await screen.findByText('66.7%')).toBeInTheDocument();
    expect(screen.getByText('102%')).toHaveClass('text-bad');
    expect(screen.getByText('Cost, all time')).toBeInTheDocument();
  });

  it('lists only who spent something, and says a $0 budget turns AI off', async () => {
    stubApi({
      'GET /api/admin/usage': () => ({ ...usage, users: [
        ...usage.users,
        { id: 3, email: 'off@example.com', name: 'Off', monthly_budget_usd: 0, month_spend_usd: 0.004 },
        { id: 4, email: 'idle@example.com', name: 'Idle', monthly_budget_usd: 10, month_spend_usd: 0 },
        { id: 5, email: 'idle2@example.com', name: 'Idle Two', monthly_budget_usd: 10, month_spend_usd: 0 },
      ] }),
    });
    renderAdmin('/usage');
    const off = (await screen.findByText('Off')).closest('tr')!;
    expect(off).toHaveTextContent('<$0.01');
    expect(off).toHaveTextContent('AI off');
    expect(screen.queryByText('Idle')).toBeNull();
    expect(screen.getByText('2 other users have spent nothing this month.')).toBeInTheDocument();
  });
});

describe('CompaniesPage', () => {
  it('puts failing companies first and filters to them', async () => {
    stubApi({
      'GET /api/admin/companies': () => ({ companies: [company(), company({ id: 2, name: 'Broken Co', last_fetch_ok: false, last_fetch_error: 'HTTP 404', jobs_open: 0 })] }),
    });
    renderAdmin('/companies');
    const rows = await screen.findAllByRole('row');
    expect(rows[1]).toHaveTextContent('Broken Co');
    expect(screen.getByText('HTTP 404')).toBeInTheDocument();
    await userEvent.click(screen.getByLabelText(/Only failing/));
    expect(screen.queryByText('Jump Trading')).toBeNull();
  });

  it('lists companies still waiting for a job board, 20 at a time, under the page title', async () => {
    const wanted = (id: number, over: Record<string, unknown> = {}) => ({
      id, name: `Waiting Co ${id}`, url: '', title: '', wanted_at: '2026-12-01T10:00:00Z', jobs: 1, checked_at: '2026-12-08T10:00:00Z', ...over,
    });
    stubApi({
      'GET /api/admin/companies/wanted': () => ({ companies: [
        wanted(7, { name: 'Corner Bakery Labs', url: 'https://careers.example.com/1', title: 'Data Engineer', jobs: 2, checked_at: null }),
        ...Array.from({ length: 24 }, (_, i) => wanted(100 + i)),
      ] }),
    });
    renderAdmin('/companies');
    const heading = await screen.findByRole('heading', { name: 'Waiting for a job board (25)' });
    const section = heading.closest('section')!;
    expect(section).toHaveTextContent('Corner Bakery Labs');
    expect(section).toHaveTextContent('2 jobs added, latest "Data Engineer"');
    expect(section).toHaveTextContent('looked not yet');
    expect(section.querySelectorAll('li')).toHaveLength(20);
    await userEvent.click(within(section).getByRole('button', { name: 'Show more (5 left)' }));
    expect(section.querySelectorAll('li')).toHaveLength(25);
    // The section is a card on the Companies page: one h1, and the tab keeps the page's name.
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(document.title).toMatch(/^Companies/);
  });

  it('names industries and marks companies that are switched off', async () => {
    stubApi({
      'GET /api/admin/industries': () => ({ industries: [{ id: 'trading', label: 'Trading & Quant' }] }),
      'GET /api/admin/companies': () => ({ companies: [company(), company({ id: 3, name: 'Paused Co', industry: 'real_estate', enabled: false, jobs_open: 0 })] }),
    });
    renderAdmin('/companies');
    expect(await screen.findByText('Trading & Quant')).toBeInTheDocument();
    expect(screen.getByText('Real estate')).toBeInTheDocument(); // not in the list: a readable form of the id
    expect(within(screen.getByText('Paused Co').closest('td')!).getByText('off')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Search companies by name, job board or industry'), 'quant');
    expect(screen.queryByText('Paused Co')).toBeNull();
    expect(screen.getByText('Jump Trading')).toBeInTheDocument();
  });
});

describe('ContentPage', () => {
  it('shows hidden content with the moderation reason, and publishes it', async () => {
    let set: Record<string, string> = {};
    stubApi({ 'PUT /api/admin/content/post/5/status': (init) => ((set = jsonBody(init)), undefined) });
    renderAdmin('/content');
    expect(await screen.findByText('How I got my offer')).toBeInTheDocument();
    expect(screen.getByText(/Looks like an advert\. \(spam\)/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() => expect(set).toEqual({ status: 'published' }));
  });

  it('asks before deleting, and filters by kind', async () => {
    let deleted = false;
    const urls: string[] = [];
    stubApi({
      'GET /api/admin/content': (_i, url) => ((urls.push(url.search)), { items: [content({ kind: 'comment', id: 9, status: 'published', moderation: null })] }),
      'DELETE /api/admin/content/comment/9': () => ((deleted = true), undefined),
    });
    renderAdmin('/content');
    await userEvent.click(await screen.findByRole('button', { name: /Delete…/ }));
    await userEvent.click(screen.getByRole('button', { name: /Delete for good/ }));
    await waitFor(() => expect(deleted).toBe(true));
    await userEvent.click(screen.getByRole('button', { name: 'Comments' }));
    await waitFor(() => expect(urls.some((u) => u.includes('kind=comment') && u.includes('status=rejected'))).toBe(true));
  });
});

describe('EmailPage', () => {
  it('previews templates and sends a test when email is on', async () => {
    let to = '';
    const previews: string[] = [];
    const preview = (_i: RequestInit | undefined, url: URL) => {
      previews.push(url.pathname + url.search);
      const name = url.pathname.split('/').pop()!;
      return url.searchParams.get('format') === 'text'
        ? new Response(`Subject: ${name} subject\n\n${name} as text`, { headers: { 'Content-Type': 'text/plain' } })
        : new Response(`<html><head><style>@media (prefers-color-scheme: dark) { p { color: #fff } }</style></head><body><p>${name} email</p></body></html>`, { headers: { 'Content-Type': 'text/html' } });
    };
    stubApi({
      'GET /api/admin/email': () => ({
        config: { enabled: true, provider: 'smtp', from: 'Wera <hi@wera.example>', public_url: 'https://wera.example' },
        templates: ['verify', 'digest'],
        outbox: [{ id: 1, to: 'ada@example.com', tag: 'digest', subject: 'Your matches', status: 'failed', attempts: 3, last_error: '550 mailbox full', created_at: '2026-10-13T00:00:00Z', sent_at: null }],
      }),
      'GET /api/admin/email/preview/verify': preview,
      'GET /api/admin/email/preview/digest': preview,
      'POST /api/admin/email/test': (init) => ((to = jsonBody<{ to: string }>(init).to), { queued_to: 'me@example.com' }),
    });
    renderAdmin('/email');
    const frame = await screen.findByTitle('Confirm email email preview');
    expect(frame).toHaveAttribute('sandbox', '');
    expect(frame.getAttribute('srcdoc')).toContain('verify email');
    // In the console's theme (light), until dark is picked for the email.
    expect(frame.getAttribute('srcdoc')).toContain('@media (max-width: 0px)');
    expect(screen.getByRole('button', { name: 'Light email' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Dark email' }));
    await waitFor(() => expect(screen.getAllByTitle('Confirm email email preview').some((f) => f.getAttribute('srcdoc')?.includes('@media (min-width: 0px)'))).toBe(true));
    // Every template is fetched up front, so switching shows it at once.
    await waitFor(() => expect(previews).toEqual(expect.arrayContaining(['/api/admin/email/preview/verify', '/api/admin/email/preview/digest'])));
    await userEvent.click(screen.getByRole('button', { name: 'Daily digest' }));
    await waitFor(() => expect(screen.getAllByTitle('Daily digest email preview').some((f) => f.getAttribute('srcdoc')?.includes('digest email'))).toBe(true));
    await userEvent.click(screen.getByRole('button', { name: 'Text' }));
    expect(await screen.findByText(/digest as text/)).toBeInTheDocument();
    expect(screen.getByText('550 mailbox full')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Test recipient'), 'me@example.com');
    await userEvent.click(screen.getByRole('button', { name: /Send test/ }));
    expect(await screen.findByText('Test queued to me@example.com.')).toBeInTheDocument();
    expect(to).toBe('me@example.com');
  });
});

describe('AuditPage', () => {
  it('describes each change and loads older ones', async () => {
    stubApi({
      'GET /api/admin/audit': (_i, url) =>
        url.searchParams.get('before')
          ? { entries: [audit(1, { action: 'run.trigger', target: '', detail: {} })] }
          : { entries: Array.from({ length: 50 }, (_, i) => audit(100 - i)) },
    });
    renderAdmin('/audit');
    expect((await screen.findAllByText('Changed an account')).length).toBe(50);
    expect(screen.getAllByText('monthly budget usd: 25')[0]).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Older' }));
    expect(await screen.findByText('Started a pipeline run')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Older' })).toBeNull();
  });
});

describe('TrafficPage', () => {
  const day = (d: string, visitors: number, pageviews: number, signups = 0) => ({ day: d, visitors, pageviews, sessions: visitors, bounces: 1, signups, avg_visit_seconds: 42 });
  const traffic = (days: number) => ({
    days, time_zone: 'UTC',
    totals: { visitors: 15, pageviews: 40, sessions: 18, bounce_rate: 38.9, avg_visit_seconds: 125, views_per_visit: 2.2, signups: 2, live_visitors: 3 },
    per_day: [day('2026-11-10', 5, 12), day('2026-11-11', 10, 28, 2)],
    pages: [{ label: '/', visitors: 12, pageviews: 20, avg_engaged_seconds: 30 }, { label: '/jobs/:id', visitors: 4, pageviews: 9 }],
    landing: [{ label: '/', visitors: 12, sessions: 14, bounce_rate: 42.9, avg_engaged_seconds: 31 }],
    referrers: [{ label: 'linkedin.com', visitors: 6, sessions: 7, bounce_rate: 20, avg_engaged_seconds: 80 }],
    campaigns: null, devices: [{ label: 'Mobile', visitors: 9 }], browsers: null, systems: null, countries: [{ label: 'KE', visitors: 5 }],
    requests: [{ day: '2026-11-10', requests: 900, errors_4xx: 10, errors_5xx: 0, avg_ms: 40 }, { day: '2026-11-11', requests: 1200, errors_4xx: 12, errors_5xx: 3, avg_ms: 55 }],
    top_routes: [{ route: '/api/jobs/{id}', method: 'GET', requests: 800, errors_5xx: 3, avg_ms: 70 }],
  });

  it('shows dashes, not zeros, until the numbers arrive', async () => {
    stubApi({ 'GET /api/admin/traffic': () => new Promise<Response>(() => {}) });
    renderAdmin('/traffic');
    expect(await screen.findByText('Visitors today')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
    expect(screen.queryByText('No visits yet.')).not.toBeInTheDocument();
    expect(screen.queryByText('some from visits not counted')).not.toBeInTheDocument();
  });

  it("shows today's visitors against yesterday, where they came from, and the API's errors", async () => {
    const asked: string[] = [];
    stubApi({ 'GET /api/admin/traffic': (_init, url) => (asked.push(String(url)), traffic(30)) });
    renderAdmin('/traffic');
    expect(await screen.findByText('+5 vs yesterday')).toBeInTheDocument();
    expect(screen.getByText('3 on the site now')).toBeInTheDocument();
    expect(screen.getByText('39%')).toBeInTheDocument();
    expect(screen.getByText('2m 05s')).toBeInTheDocument();
    expect(screen.getByText('linkedin.com')).toBeInTheDocument();
    expect(screen.getByText('/api/jobs/{id}')).toBeInTheDocument();
    expect(screen.getByText('0.14% of 2.1k requests')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '7d' }));
    await waitFor(() => expect(asked.some((u) => u.includes('days=7'))).toBe(true));
  });
});

describe('ReportsPage', () => {
  it('lists open reports, opens the details, and marks one resolved', async () => {
    let set: Record<string, unknown> = {};
    stubApi({ 'PATCH /api/admin/reports/4': (init) => ((set = jsonBody(init)), undefined) });
    renderAdmin('/reports');
    expect(await screen.findByText('The phone box was left empty.')).toBeInTheDocument();
    expect(screen.getByText('boards.greenhouse.io/acme/jobs/1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show details' }));
    expect(await screen.findByText(/"status": "skipped"/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mark resolved' }));
    await waitFor(() => expect(set).toEqual({ resolved: true }));
  });

  it('shows autofill quality by system, and the worst fields first', async () => {
    stubApi();
    renderAdmin('/quality');
    expect(await screen.findByText('By applicant system')).toBeInTheDocument();
    expect(screen.getByText('phone · Workday')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Lever dropped to 66.7 from an average of 91.7');
    expect(screen.getByText('91.7')).toBeInTheDocument();
  });

  it('picks the period with the same control as Traffic', async () => {
    const asked: string[] = [];
    stubApi({ 'GET /api/admin/autofill-quality': (_i, url) => (asked.push(url.searchParams.get('days') ?? ''), { days: 30, rows: [] }) });
    renderAdmin('/quality');
    const period = await screen.findByRole('group', { name: 'Period' });
    expect(within(period).getByRole('button', { name: '30d' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(within(period).getByRole('button', { name: '7d' }));
    await waitFor(() => expect(asked).toContain('7'));
  });
});

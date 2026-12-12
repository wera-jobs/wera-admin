import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { overview, run, stubApi } from '../test/fixtures';
import { jsonResponse, renderAdmin } from '../test/render';

describe('OverviewPage', () => {
  it('says when nothing needs attention', async () => {
    stubApi();
    renderAdmin();
    expect(await screen.findByText('Nothing right now.')).toBeInTheDocument();
    expect(screen.getByText(/of \$100 cap/)).toBeInTheDocument();
  });

  it('lists what needs attention, with links', async () => {
    stubApi({
      'GET /api/admin/overview': () => overview({ last_run_status: 'failed', companies_failing: 3, content_hidden: 1, reports_open: 2, email_failed_7d: 2, month_spend_usd: 95 }),
    });
    renderAdmin();
    expect(await screen.findByText('The last pipeline run failed')).toBeInTheDocument();
    expect(screen.getByText('3 companies failed their last fetch').closest('a')).toHaveAttribute('href', '/companies');
    expect(screen.getByText('1 post or comment hidden by moderation')).toBeInTheDocument();
    expect(screen.getByText('2 problem reports from the extension to read').closest('a')).toHaveAttribute('href', '/reports');
    expect(screen.getByText('2 emails failed this week')).toBeInTheDocument();
    expect(screen.getByText('AI spend is at 95% of the $100 monthly cap')).toBeInTheDocument();
  });

  it("lists the server's alerts, most serious first, with what and since when", async () => {
    stubApi({
      'GET /api/admin/overview': () => ({
        ...overview({ reports_open: 3 }),
        alerts: [
          { id: 1, key: 'public-down', level: 'urgent', title: 'The public site is unreachable', detail: 'The tunnel may be down.', link: '', opened_at: '2026-12-04T10:00:00Z', seen_at: '2026-12-04T10:05:00Z', resolved_at: null },
          { id: 2, key: 'livetest-failed:Ashby', level: 'normal', title: 'Live test: 7 of 8 Ashby postings failed', detail: '', link: '/quality', opened_at: '2026-12-04T09:00:00Z', seen_at: '2026-12-04T10:05:00Z', resolved_at: null },
          { id: 3, key: 'report:9', level: 'normal', title: 'New problem report #9', detail: '', link: '/reports', opened_at: '2026-12-04T09:00:00Z', seen_at: '2026-12-04T10:05:00Z', resolved_at: null },
        ],
      }),
    });
    renderAdmin();
    expect(await screen.findByText('The public site is unreachable')).toBeInTheDocument();
    expect(screen.getByText('The tunnel may be down.')).toBeInTheDocument();
    expect(screen.getByLabelText('Urgent')).toBeInTheDocument();
    expect(screen.getByText('Live test: 7 of 8 Ashby postings failed').closest('a')).toHaveAttribute('href', '/quality');
    expect(screen.getByText('2 older problem reports to read')).toBeInTheDocument();
    expect(screen.queryByText('Nothing right now.')).toBeNull();
  });

  it('shows many problem reports as one row, after the alerts that matter more', async () => {
    const report = (n: number) => ({ id: 100 + n, key: `report:${n}`, level: 'normal', title: `New problem report #${n}`, detail: '', link: '/reports', opened_at: '2026-12-04T09:00:00Z', seen_at: '2026-12-04T10:05:00Z', resolved_at: null });
    stubApi({
      'GET /api/admin/overview': () => ({
        ...overview({ reports_open: 14 }),
        alerts: [
          ...[18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 6, 7, 8, 5].map(report),
          { id: 1, key: 'email-off', level: 'normal', title: 'Email is off', detail: '', link: '/email', opened_at: '2026-12-05T09:00:00Z', seen_at: '2026-12-05T09:00:00Z', resolved_at: null },
          { id: 2, key: 'runs-stale', level: 'urgent', title: 'The pipeline has not run on time', detail: '', link: '/runs', opened_at: '2026-12-01T09:00:00Z', seen_at: '2026-12-01T09:00:00Z', resolved_at: null },
        ],
      }),
    });
    renderAdmin();
    await screen.findByText('14 new problem reports');
    expect(screen.queryByText(/New problem report #/)).toBeNull();
    const rows = within(screen.getByRole('heading', { name: 'Needs attention' }).closest('section')!).getAllByRole('listitem');
    expect(rows.map((r) => r.textContent?.replace(/\d+[a-z]+ ago|just now/, '').trim())).toEqual([
      'The pipeline has not run on time', 'Email is off', '14 new problem reports',
    ]);
    expect(screen.getByText('14 new problem reports').closest('a')).toHaveAttribute('href', '/reports');
  });

  it('starts a run, and says when one is already going', async () => {
    let started = 0;
    stubApi({
      'POST /api/admin/runs': () => ((started += 1), started === 1 ? { status: 'triggered' } : jsonResponse(409, { error: 'a pipeline run is already in progress' })),
      'GET /api/admin/runs': () => ({ runs: [run()] }),
    });
    renderAdmin();
    await userEvent.click(await screen.findByRole('button', { name: 'Run now' }));
    expect(await screen.findByText('Run started. It shows up under Runs.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Run now' }));
    expect(await screen.findByText('a pipeline run is already in progress')).toBeInTheDocument();
  });

  it('navigates from the sidebar', async () => {
    stubApi();
    renderAdmin();
    await screen.findByRole('heading', { name: 'Overview' });
    await userEvent.click(screen.getAllByRole('link', { name: 'Audit log' })[0]);
    expect(await screen.findByRole('heading', { name: 'Audit log' })).toBeInTheDocument();
  });
});

describe('the spend warning on every page', () => {
  it('stays away below 80% of the cap', async () => {
    stubApi({ 'GET /api/admin/overview': () => overview({ month_spend_usd: 50 }) });
    renderAdmin('/users');
    expect(await screen.findByText('ada@example.com')).toBeInTheDocument();
    expect(screen.queryByText(/monthly cap/)).toBeNull();
  });

  it('warns from 80%, on any page', async () => {
    stubApi({ 'GET /api/admin/overview': () => overview({ month_spend_usd: 85 }) });
    renderAdmin('/users');
    expect(await screen.findByText('AI spend is at 85% of the $100 monthly cap')).toBeInTheDocument();
    expect(screen.getByText(/stop for everyone until next month/)).toBeInTheDocument();
  });

  it('says AI is off for everyone once the cap is reached', async () => {
    stubApi({ 'GET /api/admin/overview': () => overview({ month_spend_usd: 100.4 }) });
    renderAdmin('/users');
    expect(await screen.findByRole('alert')).toHaveTextContent('AI spend has reached the $100 monthly cap');
    expect(screen.getByRole('alert')).toHaveTextContent(/off for everyone until next month/);
  });
});

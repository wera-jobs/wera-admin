import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { stubApi } from '../test/fixtures';
import { jsonResponse, renderAdmin } from '../test/render';

const alert = (over: Record<string, unknown>) => ({
  id: 1, key: 'spend-80', level: 'normal', title: 'AI spend is at 80% of the cap', detail: '$80.00 of the $100 monthly cap spent.', link: '/usage',
  opened_at: '2026-12-04T10:00:00Z', seen_at: '2026-12-04T10:05:00Z', resolved_at: null, ...over,
});

describe('AlertsPage', () => {
  it('lists open and cleared alerts, and links to their pages', async () => {
    stubApi({
      'GET /api/admin/alerts': () => ({
        open: [alert({})],
        recent: [alert({ id: 2, key: 'public-down', level: 'urgent', title: 'The public site is unreachable', detail: '', link: '', resolved_at: '2026-12-04T10:30:00Z' })],
      }),
    });
    renderAdmin('/alerts');
    expect((await screen.findByText('AI spend is at 80% of the cap')).closest('a')).toHaveAttribute('href', '/usage');
    expect(screen.getByRole('heading', { name: 'Cleared this week' })).toBeInTheDocument();
    expect(screen.getByText('The public site is unreachable')).toBeInTheDocument();
    expect(screen.getByText(/cleared/)).toBeInTheDocument();
  });

  it('explains that phone alerts need https here, and sends a test through ntfy', async () => {
    stubApi({
      'GET /api/admin/push': () => ({ vapid_public_key: 'BPub', channels: ['ntfy'], subscriptions: [{ id: 3, endpoint: 'https://push.example/1', levels: ['urgent'], device: 'Pixel 9' }] }),
      'POST /api/admin/push/test': () => ({ sent: 1 }),
    });
    renderAdmin('/alerts');
    expect(await screen.findByText(/cannot get alerts at this address/)).toBeInTheDocument();
    expect(screen.getByText('Pixel 9')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Send a test alert' }));
    expect(await screen.findByText('Test sent to 1 place.')).toBeInTheDocument();
  });

  it("shows the server's reason when a test reaches nobody", async () => {
    stubApi({
      'GET /api/admin/push': () => ({ vapid_public_key: '', channels: ['webpush'], subscriptions: [] }),
      'POST /api/admin/push/test': () => jsonResponse(502, { error: 'no device took the test' }),
    });
    renderAdmin('/alerts');
    await userEvent.click(await screen.findByRole('button', { name: 'Send a test alert' }));
    expect(await screen.findByText('no device took the test')).toBeInTheDocument();
  });
});

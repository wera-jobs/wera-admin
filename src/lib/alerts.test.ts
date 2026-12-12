import { describe, expect, it } from 'vitest';
import type { AdminAlert } from '../api/types';
import { summarizeAlerts } from './alerts';

const alert = (id: number, over: Partial<AdminAlert> = {}): AdminAlert => ({
  id, key: `k${id}`, level: 'normal', title: `Alert ${id}`, detail: '', link: '', opened_at: '2026-12-04T09:00:00Z',
  seen_at: '2026-12-04T09:00:00Z', resolved_at: null, ...over,
});
const report = (n: number, at: string) => alert(100 + n, { key: `report:${n}`, title: `New problem report #${n}`, link: '/reports', opened_at: at });

describe('summarizeAlerts', () => {
  it('reads many problem reports as one row, so they do not bury the rest', () => {
    const out = summarizeAlerts([
      report(9, '2026-12-04T09:00:00Z'), report(6, '2026-12-04T09:00:00Z'), report(18, '2026-12-05T09:00:00Z'),
      alert(1, { key: 'email-off', title: 'Email is off' }),
    ]);
    expect(out.map((a) => a.title)).toEqual(['3 new problem reports', 'Email is off']);
    expect(out[0]).toMatchObject({ link: '/reports', opened_at: '2026-12-05T09:00:00Z', resolved_at: null });
  });

  it('keeps a single report as it is', () => {
    expect(summarizeAlerts([report(4, '2026-12-04T09:00:00Z')]).map((a) => a.title)).toEqual(['New problem report #4']);
  });

  it('puts the most urgent first, then the newest, whatever order the server sent', () => {
    const out = summarizeAlerts([
      alert(1, { level: 'info', title: 'info', opened_at: '2026-12-06T00:00:00Z' }),
      alert(2, { level: 'normal', title: 'older', opened_at: '2026-12-01T00:00:00Z' }),
      alert(3, { level: 'urgent', title: 'urgent', opened_at: '2026-11-01T00:00:00Z' }),
      alert(4, { level: 'normal', title: 'newer', opened_at: '2026-12-05T00:00:00-06:00' }),
    ]);
    expect(out.map((a) => a.title)).toEqual(['urgent', 'newer', 'older', 'info']);
  });

  it('says cleared reports were reports, not new ones', () => {
    const cleared = [report(1, '2026-12-01T00:00:00Z'), report(2, '2026-12-02T00:00:00Z')].map((r) => ({ ...r, resolved_at: '2026-12-03T00:00:00Z' }));
    expect(summarizeAlerts(cleared)[0]).toMatchObject({ title: '2 problem reports', resolved_at: '2026-12-03T00:00:00Z' });
  });
});

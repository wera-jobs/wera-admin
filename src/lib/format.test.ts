import { describe, expect, it } from 'vitest';
import { dateAndTime, money, moneyExact, runDuration, span } from './format';

describe('money', () => {
  it('shows dollars and cents, whole dollars without cents, and under a cent as <$0.01', () => {
    expect(money(0.2262)).toBe('$0.23');
    expect(money(2.7)).toBe('$2.70');
    expect(money(1204.5)).toBe('$1,204.50');
    expect(money(10)).toBe('$10');
    expect(money(200)).toBe('$200');
    expect(money(0)).toBe('$0');
    expect(money(0.001092)).toBe('<$0.01');
    expect(money(null)).toBe('—');
  });

  it('gives the exact amount only when rounding hid some of it', () => {
    expect(moneyExact(0.001092)).toBe('$0.001092');
    expect(moneyExact(0.2262)).toBe('$0.2262');
    expect(moneyExact(2.7)).toBeUndefined();
    expect(moneyExact(10)).toBeUndefined();
    expect(moneyExact(0)).toBeUndefined();
  });
});

describe('durations', () => {
  it('reads seconds, minutes, then hours', () => {
    expect(span(3.6)).toBe('3.6s');
    expect(span(78)).toBe('1m 18s');
    expect(span(19_452)).toBe('5h 24m'); // a production run, not "324m 12s"
  });

  it('counts a run in progress up to now', () => {
    const started = '2026-12-11T14:00:00Z';
    expect(runDuration(started, '2026-12-11T18:42:00Z')).toBe('4h 42m');
    expect(runDuration(started, null, Date.parse('2026-12-11T16:10:00Z'))).toBe('2h 10m so far');
  });
});

describe('dateAndTime', () => {
  it('shows the date and local time', () => {
    const at = new Date(2026, 11, 9, 8, 0).toISOString();
    expect(dateAndTime(at)).toMatch(/^Dec 9, 8:00\sAM$/);
  });
});

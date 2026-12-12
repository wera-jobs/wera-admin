import { describe, expect, it } from 'vitest';
import { longDate, shortDay } from './chartDates';

describe('chart dates', () => {
  it('names days as dates, in the UTC days the API counts', () => {
    expect(shortDay('2026-12-04')).toBe('Dec 4');
    expect(longDate('2026-12-04')).toBe('Fri, Dec 4');
  });

  it("shows a run's start in local time", () => {
    const at = new Date(2026, 11, 9, 8, 5).toISOString();
    expect(shortDay(at)).toBe('Dec 9, 08:05');
    expect(longDate(at)).toMatch(/^Wed, Dec 9, 8:05\sAM$/);
  });
});

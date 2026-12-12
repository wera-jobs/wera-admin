import { describe, expect, it } from 'vitest';
import { money, moneyExact } from './format';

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

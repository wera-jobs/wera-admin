/** Relative time: "3h ago". Clamps future timestamps to "just now". */
export function relTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min}m ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return `${Math.round(d / 30)}mo ago`;
}

/** Absolute date for title tooltips, in the browser's local time zone. */
export function absTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

/**
 * Dollars and cents: "$0.23", "$1,204.50"; whole dollars without cents
 * ("$10", a budget). A cost under a cent reads "<$0.01" (moneyExact has
 * the amount, for a tooltip).
 */
export function money(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return '—';
  if (n === 0) return '$0';
  if (Math.abs(n) < 0.01) return n < 0 ? '-<$0.01' : '<$0.01';
  const digits = Number.isInteger(n) ? 0 : 2;
  return `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

/** The exact amount when money() rounded some of it away, for a tooltip: "$0.001092". */
export function moneyExact(n: number | null | undefined): string | undefined {
  if (n == null || !Number.isFinite(n) || Math.abs(Math.round(n * 100) / 100 - n) < 1e-9) return undefined;
  return `$${Number(n.toFixed(6))}`;
}

/** Compact numbers: 712.3k, 1.2M. */
export function compact(n: number | null | undefined): string {
  if (n == null || !Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

/** Percent with one decimal: 88.7%. */
export function pct(n: number | null | undefined, digits = 1): string {
  if (n == null || !Number.isFinite(n)) return '—';
  return `${n.toFixed(digits)}%`;
}

/** Run duration between started_at and finished_at: "2.4s" or "1m 12s". */
export function runDuration(started: string, finished: string | null): string {
  if (!finished) return '…';
  const sec = (new Date(finished).getTime() - new Date(started).getTime()) / 1_000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const m = Math.floor(sec / 60);
  return `${m}m ${Math.round(sec % 60)}s`;
}

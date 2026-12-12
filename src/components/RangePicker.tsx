import clsx from 'clsx';

/** A period in days as a segmented control: 7d / 30d / 90d. */
export function RangePicker({ value, onChange, options = [7, 30, 90] }: { value: number; onChange: (days: number) => void; options?: readonly number[] }) {
  return (
    <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Period">
      {options.map((d) => (
        <button key={d} type="button" aria-pressed={value === d} onClick={() => onChange(d)} title={`Last ${d} days`}
          className={clsx('rounded-md px-2.5 py-1 font-mono text-xs', value === d ? 'bg-surface-2 text-text' : 'text-muted hover:text-text')}>
          {d}d
        </button>
      ))}
    </div>
  );
}

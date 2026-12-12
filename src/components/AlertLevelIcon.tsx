import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import type { AlertLevel } from '../api/types';

const LEVEL_LABEL: Record<AlertLevel, string> = { urgent: 'Urgent', normal: 'Needs a look', info: 'For information' };

/** An alert's level as an icon (named for screen readers). */
export function AlertLevelIcon({ level }: { level: AlertLevel }) {
  const cls = 'mt-0.5 size-4 shrink-0';
  const label = LEVEL_LABEL[level];
  if (level === 'urgent') return <AlertOctagon role="img" className={`${cls} text-bad`} aria-label={label} />;
  if (level === 'normal') return <AlertTriangle role="img" className={`${cls} text-warn`} aria-label={label} />;
  return <Info role="img" className={`${cls} text-muted`} aria-label={label} />;
}

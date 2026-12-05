import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 639px)'; // below Tailwind's sm

function media(): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null;
}

/** Whether the screen is phone-narrow: tables then show as stacked rows. */
export function usePhone(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const m = media();
      m?.addEventListener('change', onChange);
      return () => m?.removeEventListener('change', onChange);
    },
    () => media()?.matches ?? false,
    () => false,
  );
}

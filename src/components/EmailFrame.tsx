import { useState } from 'react';
import clsx from 'clsx';
import { forPreview, type EmailScheme } from '../lib/emailPolicy';

type Layer = { id: number; doc: string; ready: boolean };

/**
 * An email in a sandboxed frame: no scripts, no requests. A new email loads
 * in a hidden frame over the one on screen and takes its place once it has
 * painted, so switching emails, or light and dark, never shows an empty
 * (white) frame. Frames are transparent: the box behind them has the
 * email's own background.
 */
export function EmailFrame({ html, scheme, title }: { html: string; scheme: EmailScheme; title: string }) {
  const doc = forPreview(html, scheme);
  const [layers, setLayers] = useState<Layer[]>(() => [{ id: 1, doc, ready: false }]);
  const last = layers[layers.length - 1];
  if (last.doc !== doc) {
    // A new email: load it over the newest one already shown.
    setLayers([...layers.filter((l) => l.ready).slice(-1), { id: last.id + 1, doc, ready: false }]);
  }
  const loaded = (id: number) =>
    // Two animation frames after load, the new email has been painted.
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setLayers((ls) => {
          const i = ls.findIndex((l) => l.id === id);
          return i < 0 ? ls : ls.slice(i).map((l, j) => (j === 0 ? { ...l, ready: true } : l));
        }),
      ),
    );
  return (
    <div className="relative size-full">
      {layers.map((l) => (
        <iframe
          key={l.id}
          title={title}
          srcDoc={l.doc}
          sandbox=""
          onLoad={() => loaded(l.id)}
          aria-hidden={l.ready ? undefined : true}
          tabIndex={l.ready ? undefined : -1}
          className={clsx('absolute inset-0 size-full border-0 bg-transparent', !l.ready && 'opacity-0')}
        />
      ))}
    </div>
  );
}

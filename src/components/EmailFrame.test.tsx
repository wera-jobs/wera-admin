import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { forPreview } from '../lib/emailPolicy';
import { EmailFrame } from './EmailFrame';

const frames = (c: HTMLElement) => [...c.querySelectorAll('iframe')];
const visible = (f: HTMLIFrameElement) => !f.className.includes('opacity-0');

describe('EmailFrame', () => {
  it('keeps the email on screen until the next one has loaded, so switching never shows an empty frame', async () => {
    const { container, rerender } = render(<EmailFrame html="<p>first</p>" scheme="light" title="Preview" />);
    const [first] = frames(container);
    expect(first).toHaveAttribute('sandbox', '');
    expect(visible(first)).toBe(false); // nothing to show until it loads
    fireEvent.load(first);
    await waitFor(() => expect(visible(frames(container)[0])).toBe(true));

    rerender(<EmailFrame html="<p>second</p>" scheme="light" title="Preview" />);
    const [shown, next] = frames(container);
    expect(shown).toBe(first);
    expect(visible(shown)).toBe(true);
    expect(visible(next)).toBe(false);
    expect(next).toHaveAttribute('aria-hidden', 'true');
    expect(next.getAttribute('srcdoc')).toContain('second');

    fireEvent.load(next);
    await waitFor(() => expect(frames(container)).toHaveLength(1));
    expect(frames(container)[0]).toBe(next);
    expect(visible(next)).toBe(true);
    expect(next).not.toHaveAttribute('aria-hidden');
  });
});

describe('forPreview', () => {
  it('puts a policy that blocks every request first in the head', () => {
    const out = forPreview('<html><head><title>x</title></head><body></body></html>', 'light');
    expect(out).toMatch(/^<html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><title>/);
  });

  it('adds the policy to a fragment without a head', () => {
    expect(forPreview('<p>hi</p>', 'dark')).toMatch(/^<meta http-equiv="Content-Security-Policy"[^>]+><p>hi<\/p>$/);
  });

  // A frame follows the computer's light or dark setting, so the email's own
  // rules are fixed to the scheme the preview asks for.
  const email = `<html><head><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
<style>@media (max-width: 620px) { .card { padding: 0 } } @media (prefers-color-scheme: dark) { .bg { background: #111214 } }</style></head><body></body></html>`;

  it('shows the dark look for dark, whatever the computer is set to', () => {
    const out = forPreview(email, 'dark');
    expect(out).toContain('@media (min-width: 0px) { .bg { background: #111214 } }');
    expect(out).toContain('<meta name="color-scheme" content="dark">');
    expect(out).toContain('<meta name="supported-color-schemes" content="dark">');
    expect(out).toContain('@media (max-width: 620px)');
  });

  it('never applies the dark rules for light', () => {
    const out = forPreview(email, 'light');
    expect(out).toContain('@media (max-width: 0px) { .bg { background: #111214 } }');
    expect(out).toContain('<meta name="color-scheme" content="light">');
    expect(out).not.toMatch(/prefers-color-scheme/);
  });
});

import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { withPolicy } from '../lib/emailPolicy';
import { EmailFrame } from './EmailFrame';

const frames = (c: HTMLElement) => [...c.querySelectorAll('iframe')];
const visible = (f: HTMLIFrameElement) => !f.className.includes('opacity-0');

describe('EmailFrame', () => {
  it('keeps the email on screen until the next one has loaded, so switching never shows an empty frame', async () => {
    const { container, rerender } = render(<EmailFrame html="<p>first</p>" title="Preview" />);
    const [first] = frames(container);
    expect(first).toHaveAttribute('sandbox', '');
    expect(visible(first)).toBe(false); // nothing to show until it loads
    fireEvent.load(first);
    await waitFor(() => expect(visible(frames(container)[0])).toBe(true));

    rerender(<EmailFrame html="<p>second</p>" title="Preview" />);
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

describe('withPolicy', () => {
  it('puts a policy that blocks every request first in the head', () => {
    const out = withPolicy('<html><head><title>x</title></head><body></body></html>');
    expect(out).toMatch(/^<html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><title>/);
  });

  it('adds the policy to a fragment without a head', () => {
    expect(withPolicy('<p>hi</p>')).toMatch(/^<meta http-equiv="Content-Security-Policy"[^>]+><p>hi<\/p>$/);
  });
});

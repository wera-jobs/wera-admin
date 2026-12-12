// The preview's own policy, on top of the console's: inline styles and
// data: images only, so the email can fetch nothing.
const POLICY = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">`;

export type EmailScheme = 'light' | 'dark';

/**
 * The email as the preview shows it: its policy first in its head, and its
 * light or dark look fixed to `scheme`. A frame's "prefers-color-scheme"
 * follows the computer's setting, not the console's theme, so those media
 * features are rewritten to ones that always hold (min-width: 0px) or never
 * do for a frame on screen (max-width: 0px), and the color-scheme metas
 * name the one scheme.
 */
export function forPreview(html: string, scheme: EmailScheme): string {
  const fixed = html
    .replace(/\(\s*prefers-color-scheme\s*:\s*(light|dark)\s*\)/gi, (_, s: string) => (s.toLowerCase() === scheme ? '(min-width: 0px)' : '(max-width: 0px)'))
    .replace(/(<meta\s+name=["'](?:color-scheme|supported-color-schemes)["']\s+content=["'])[^"']*(["'])/gi, `$1${scheme}$2`);
  return /<head[^>]*>/i.test(fixed) ? fixed.replace(/<head[^>]*>/i, (head) => head + POLICY) : POLICY + fixed;
}

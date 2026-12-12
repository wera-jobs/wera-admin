// The preview's own policy, on top of the console's: inline styles and
// data: images only, so the email can fetch nothing.
const POLICY = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">`;

/** The email with its policy as the first thing in its head. */
export function withPolicy(html: string): string {
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (head) => head + POLICY) : POLICY + html;
}

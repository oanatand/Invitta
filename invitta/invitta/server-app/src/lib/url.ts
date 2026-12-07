/**
 * The public address of the website, for links we put in emails.
 * 1. APP_URL, when it is set (the reliable choice for production);
 * 2. otherwise the address the visitor is actually using, taken from the request (Origin, Referer or the
 *    forwarded host), so the link works even if APP_URL was forgotten;
 * 3. otherwise localhost (local development).
 */
export function publicBaseUrl(req?: Request): string {
  const fromEnv = process.env.APP_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  if (req) {
    const origin = req.headers.get("origin");
    if (origin && /^https?:\/\//.test(origin)) return origin.replace(/\/+$/, "");
    const referer = req.headers.get("referer");
    if (referer) {
      try {
        return new URL(referer).origin;
      } catch {}
    }
    const host = req.headers.get("x-forwarded-host");
    if (host) return `${req.headers.get("x-forwarded-proto") ?? "https"}://${host}`;
  }
  return "http://localhost:3000";
}

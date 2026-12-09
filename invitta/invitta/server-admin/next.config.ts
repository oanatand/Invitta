import type { NextConfig } from "next";

// The browser only ever talks to server-admin. /api/* is proxied to server-app,
// so the session cookie is first-party and no CORS setup is needed.
const SERVER_APP_URL = process.env.SERVER_APP_URL ?? "http://localhost:4000";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy. What the pages really load: their own scripts and styles (Next.js inlines a few,
 * hence 'unsafe-inline'), Google Fonts, the Google Maps embed and script, the pictures couples upload
 * (data: and https:), and the leaked-password check (api.pwnedpasswords.com). Nothing may frame the site.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://maps.googleapis.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  `connect-src 'self' https://api.pwnedpasswords.com https://maps.googleapis.com${isDev ? " ws://localhost:* http://localhost:*" : ""}`,
  "frame-src https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${SERVER_APP_URL}/api/:path*` }];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/** The Supabase project this site talks to (sign-in, video uploads, video playback). Nothing else is allowed. */
function supabaseOrigin(): string {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    return "";
  }
}

/**
 * Content Security Policy: the browser's list of what this site may load and talk to.
 * If someone ever managed to sneak script or markup into a page, it couldn't load code from elsewhere,
 * send data elsewhere, or be shown inside another site's frame. Paying happens on Stripe's own page and
 * Google sign-in on Google's (both full-page redirects), so neither needs an entry here.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `media-src 'self' blob: data: ${supabaseOrigin()}`.trim(),
  `connect-src 'self' ${supabaseOrigin()}`.trim(),
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Always use https (Vercel sends this too; kept here so it holds on any host).
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Never show the site inside another site's frame (stops "clickjacking").
  { key: "X-Frame-Options", value: "DENY" },
  // Files are only ever treated as the type the server says they are.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites only learn "spinday.me", never the full address (which can hold a checkout id).
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site never needs the camera, microphone, location or other device features.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), usb=(), bluetooth=(), serial=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Answers that depend on who is asking are never stored by a shared cache.
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
};

export default nextConfig;

import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProd = process.env.NODE_ENV === "production";

const cspDirectives = [
  "default-src 'self'",
  isProd
    ? "script-src 'self' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Content-Security-Policy", value: cspDirectives },
];

const staticAssetCacheHeaders = [
  {
    key: "Cache-Control",
    value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=600",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  staticPageGenerationTimeout: 180,
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/breaks.json", headers: staticAssetCacheHeaders },
      { source: "/updates.json", headers: staticAssetCacheHeaders },
      { source: "/skills.json", headers: staticAssetCacheHeaders },
      { source: "/breaks.md", headers: staticAssetCacheHeaders },
      { source: "/llms.txt", headers: staticAssetCacheHeaders },
      { source: "/llms-full.txt", headers: staticAssetCacheHeaders },
      { source: "/tax-calendar-2026-27.ics", headers: staticAssetCacheHeaders },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/breaks/:slug.md",
        destination: "/breaks/:slug/md",
      },
    ];
  },
};

export default nextConfig;

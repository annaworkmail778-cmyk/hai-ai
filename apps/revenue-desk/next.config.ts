import type { NextConfig } from "next";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Prototype with fictional demo data: never index it.
  // The microphone is used on this site only: voice search and reel voice-over.
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
];

const nextConfig: NextConfig = {
  // This app lives inside the website repo, next to other apps with their own lockfiles:
  // pin the project root to this folder (npm scripts run from here).
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  poweredByHeader: false,
  // The former Response, Advertising and Reports pages are now tabs of Analytics.
  async redirects() {
    return [
      { source: "/response", destination: "/analytics?tab=response", permanent: false },
      { source: "/advertising", destination: "/analytics?tab=marketing", permanent: false },
      { source: "/reports", destination: "/analytics", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;

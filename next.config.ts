import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components ("use cache") is not yet reliable on Cloudflare Workers, so data
  // is cached with unstable_cache + tags instead (see src/lib/notices.ts).
  // Old static-site addresses (GitHub Pages) keep working and pass their Google ranking on.
  async redirects() {
    return [
      // www.theaksd.org -> theaksd.org (the main address). Has no effect until the domain is moved.
      { source: "/:path*", has: [{ type: "host", value: "www.theaksd.org" }], destination: "https://theaksd.org/:path*", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/notices.html", destination: "/notices", permanent: true },
      { source: "/gallery.html", destination: "/gallery", permanent: true },
      { source: "/results.html", destination: "/results", permanent: true },
    ];
  },
  images: {
    // Photos uploaded to Firebase Storage from the admin dashboard (Phase 6).
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com", pathname: "/v0/b/aksd-school-web.firebasestorage.app/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

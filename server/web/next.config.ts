import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The localized markdown paths are resolved at runtime in src/lib/news.ts.
  outputFileTracingIncludes: {
    "/*": ["./news/**/*"],
  },
  async rewrites() {
    return [
      // Serve piece assets from /public root under /pieces/* for convenience
      { source: "/pieces/:path*", destination: "/:path*" },
    ];
  },
};

export default nextConfig;

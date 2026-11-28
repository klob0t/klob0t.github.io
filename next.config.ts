import type { NextConfig } from "next";

const staticExport = process.env.BLOG_STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  ...(staticExport && { output: 'export', trailingSlash: true }),
  images: {
    unoptimized: staticExport,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // Wildcard for any hostname
      },
      {
        protocol: 'http',
        hostname: '**', // Also allow http sources
      }
    ]
  }
}

export default nextConfig;

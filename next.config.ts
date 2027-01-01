import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // The first guide moved from /concrete-cost-per-square-foot/ to /guides/ (Jan 2027).
  async redirects() {
    return [
      {
        source: '/concrete-cost-per-square-foot/',
        destination: '/guides/concrete-cost-per-square-foot/',
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;

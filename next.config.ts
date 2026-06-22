import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: '/projects',
        destination: '/projects/research',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;

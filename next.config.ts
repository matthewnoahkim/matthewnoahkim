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
      {
        source: '/projects/fun',
        destination: '/fun',
        permanent: true,
      },
      {
        source: '/projects/fun/:slug',
        destination: '/fun/:slug',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

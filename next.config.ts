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
        source: '/projects/research/asi',
        destination: '/projects/research/miura-ori',
        permanent: true,
      },
      {
        source: '/projects/research/pinn',
        destination: '/projects/research/metamaterial-generator',
        permanent: true,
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  images: {
    // 90 is used for the origami photos, where fold detail matters
    qualities: [75, 90],
  },
};

export default nextConfig;

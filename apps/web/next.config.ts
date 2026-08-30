import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Ensure Turbopack resolves packages from the monorepo root
  turbopack: {
    root: '../../',
  },
};

export default nextConfig;

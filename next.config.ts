import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep database-backed prerendering below the free Supabase pool ceiling.
  experimental: {
    cpus: 2,
    staticGenerationMaxConcurrency: 2,
    staticGenerationMinPagesPerWorker: 50,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'opengraph.githubassets.com' },
      { protocol: 'https', hostname: 'www.google.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'github.com', pathname: '/*.png' },
    ],
  },
};

export default nextConfig;

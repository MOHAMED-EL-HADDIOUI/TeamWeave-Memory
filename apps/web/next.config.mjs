/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@teamweave/ui',
    '@teamweave/core',
    '@teamweave/db',
    '@teamweave/auth',
    '@teamweave/ai',
    '@teamweave/sync',
    '@teamweave/billing',
  ],
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    domains: ['avatars.githubusercontent.com', 'lh3.googleusercontent.com', 'platform.slack-edge.com'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Remove static export and image optimization settings for Vercel
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

module.exports = nextConfig;
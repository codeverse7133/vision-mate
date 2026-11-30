import type { NextConfig } from 'next'

const nextConfig: NextConfig = { output: 'standalone', poweredByHeader: false, transpilePackages: ['@webpilot/shared'] }
export default nextConfig

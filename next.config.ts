import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ygo-assets-entities-us.yougov.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'dnc08nwcya6mg.cloudfront.net',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;

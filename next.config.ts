import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client"],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.google.com',
        pathname: '/s2/favicons**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    turbo: {
      resolveExtensions: [
        '.mdx',
        '.tsx',
        '.ts',
        '.jsx',
        '.js',
        '.mjs',
        '.json',
      ],
    },
  },
  webpack: (config, { dev, isServer }) => {
    // Only apply webpack config when not using Turbopack
    if (!dev || isServer) {
      config.externals = [...(config.externals || []), "bcrypt"];
    }
    const path = require('path');
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      'autumn-js/react': path.resolve(__dirname, 'src/stubs/autumn-react.ts'),
      'autumn-js': path.resolve(__dirname, 'src/stubs/autumn.ts'),
      'drizzle-orm': path.resolve(__dirname, 'src/stubs/drizzle-orm.ts'),
      'drizzle-orm/pg-core': path.resolve(__dirname, 'src/stubs/drizzle-pg-core.ts'),
      'assistant-stream/ai-sdk': path.resolve(__dirname, 'src/stubs/assistant-stream-ai-sdk.ts'),
    };
    return config;
  },
};

export default nextConfig;

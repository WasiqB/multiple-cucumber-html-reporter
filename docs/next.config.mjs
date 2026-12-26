import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const markdownAccept = {
      type: 'header',
      key: 'accept',
      value: '(.*text/markdown.*)',
    };

    return {
      beforeFiles: [
        {
          source: '/docs.md',
          destination: '/llms.mdx/docs/content.md',
        },
        {
          source: '/docs/:slug*.md',
          destination: '/llms.mdx/docs/:slug*/content.md',
        },
        {
          source: '/docs',
          has: [markdownAccept],
          destination: '/llms.mdx/docs/content.md',
        },
        {
          source: '/docs/:path*',
          has: [markdownAccept],
          destination: '/llms.mdx/docs/:path*/content.md',
        },
      ],
    };
  },
  images: {
    minimumCacheTTL: 60 * 60 * 24,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'k9v00w0cps.ufs.sh',
        pathname: '/f/**',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/**',
      },
    ],
  },
};

export default withMDX(config);

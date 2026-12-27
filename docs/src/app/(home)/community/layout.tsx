import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { baseUrl } from '@/lib/shared';

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Get help, contribute, join GitHub Discussions, follow the docs, and share feedback on Multiple Cucumber HTML Reporter.',
  alternates: {
    canonical: new URL('/community', baseUrl).toString(),
  },
  openGraph: {
    title: 'Community | Multiple Cucumber HTML Reporter',
    description:
      'Get help, contribute, join GitHub Discussions, follow the docs, and share feedback on Multiple Cucumber HTML Reporter.',
    url: new URL('/community', baseUrl).toString(),
  },
};

export default function CommunityLayout({ children }: { children: ReactNode }) {
  return children;
}

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { baseUrl } from '@/lib/shared';

export const metadata: Metadata = {
  title: 'Cloud Reports',
  description:
    'Join the Cloud Reports waitlist for hosted shareable links, cross-run history, flaky test detection, and team integrations. The open-source reporter stays MIT and free.',
  alternates: {
    canonical: new URL('/cloud', baseUrl).toString(),
  },
  openGraph: {
    title: 'Cloud Reports | Multiple Cucumber HTML Reporter',
    description:
      'Join the Cloud Reports waitlist for hosted shareable links, cross-run history, flaky test detection, and team integrations. The open-source reporter stays MIT and free.',
    url: new URL('/cloud', baseUrl).toString(),
  },
};

export default function CloudLayout({ children }: { children: ReactNode }) {
  return children;
}

import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { baseUrl } from '@/lib/shared';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Learn how Multiple Cucumber HTML Reporter turns Cucumber JSON and Cucumber Messages into interactive HTML reports and an Email-able Report.',
  alternates: {
    canonical: new URL('/how-it-works', baseUrl).toString(),
  },
  openGraph: {
    title: 'How It Works | Multiple Cucumber HTML Reporter',
    description:
      'Learn how Multiple Cucumber HTML Reporter turns Cucumber JSON and Cucumber Messages into interactive HTML reports and an Email-able Report.',
    url: new URL('/how-it-works', baseUrl).toString(),
  },
};

export default function HowItWorksLayout({ children }: { children: ReactNode }) {
  return children;
}

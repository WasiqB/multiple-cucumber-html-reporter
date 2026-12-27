import type { Metadata } from 'next';
import { NotFoundPage } from '@/components/not-found-page';

export const metadata: Metadata = {
  title: {
    absolute: 'Page Not Found',
  },
  description: 'The page you requested could not be found on Multiple Cucumber HTML Reporter.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DocsNotFound() {
  return <NotFoundPage />;
}

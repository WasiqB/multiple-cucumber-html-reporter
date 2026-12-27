import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { Metadata } from 'next';
import { Footer } from '@/components/footer';
import { NotFoundPage } from '@/components/not-found-page';
import { baseOptions } from '@/lib/layout.shared';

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

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <NotFoundPage />
      <Footer />
    </HomeLayout>
  );
}

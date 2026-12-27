import Link from 'next/link';
import { PageHero, PageShell } from '@/components/marketing';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const secondaryLinkClass = cn(
  buttonVariants({ size: 'lg', variant: 'outline' }),
  'h-11 justify-center rounded-full px-6 font-semibold sm:h-12',
);

export function NotFoundPage() {
  return (
    <PageShell className='flex-1 justify-center py-8 md:py-12'>
      <PageHero
        badge='404'
        title='Page not found'
        description='That URL does not match a page on this site. Head back home, browse the docs, or jump to Config Builder or Cloud Reports.'
      >
        <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center'>
          <Link
            href='/'
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-11 justify-center rounded-full bg-emerald-600 px-6 font-bold text-white hover:bg-emerald-700 hover:text-white sm:h-12',
            )}
          >
            Back to Home
          </Link>
          <Link href='/docs' className={secondaryLinkClass}>
            Read the Docs
          </Link>
          <Link href='/config-builder' className={secondaryLinkClass}>
            Config Builder
          </Link>
          <Link href='/cloud' className={secondaryLinkClass}>
            Cloud Reports
          </Link>
        </div>
      </PageHero>
    </PageShell>
  );
}

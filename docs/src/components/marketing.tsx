import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function PageShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-16 overflow-x-hidden pb-16 md:gap-20 md:pb-20', className)}>{children}</div>
  );
}

export function PageHero({
  badge,
  title,
  description,
  children,
  align = 'center',
}: {
  badge?: string;
  title: ReactNode;
  description: string;
  children?: ReactNode;
  align?: 'center' | 'left';
}) {
  return (
    <section className='px-4 pt-12 sm:px-6 sm:pt-16 md:pt-24'>
      <div
        className={cn(
          'container mx-auto flex max-w-4xl flex-col gap-5',
          align === 'center' ? 'items-center text-center' : 'items-start text-left',
        )}
      >
        {badge && (
          <div className='inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400'>
            {badge}
          </div>
        )}
        <h1 className='text-3xl font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl'>{title}</h1>
        <p className='max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400'>{description}</p>
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('mb-8 sm:mb-10', align === 'center' ? 'text-center' : 'text-left')}>
      {eyebrow && (
        <p className='mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400'>
          {eyebrow}
        </p>
      )}
      <h2 className='text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl'>{title}</h2>
      {description && (
        <p
          className={cn(
            'mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400',
            align === 'center' && 'mx-auto max-w-2xl',
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function CtaBand({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className='container mx-auto px-4 sm:px-6'>
      <div className='relative overflow-hidden rounded-3xl bg-emerald-900 px-6 py-10 text-center shadow-2xl sm:px-10 sm:py-14'>
        <div className='absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl' />
        <h2 className='relative z-10 text-2xl font-extrabold text-white sm:text-4xl'>{title}</h2>
        <p className='relative z-10 mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base'>
          {description}
        </p>
        <div className='relative z-10 mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center'>
          {children}
        </div>
      </div>
    </section>
  );
}

export function PrimaryCta({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <Link
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        buttonVariants({ size: 'lg' }),
        'h-11 justify-center rounded-full bg-emerald-400 px-6 font-bold text-emerald-950 hover:bg-emerald-300 hover:text-emerald-950 sm:h-12',
      )}
    >
      {children}
    </Link>
  );
}

export function SecondaryCta({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <Link
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        buttonVariants({ size: 'lg', variant: 'outline' }),
        'h-11 justify-center rounded-full border-emerald-200 bg-transparent px-6 font-bold text-white hover:border-emerald-100 hover:bg-emerald-800 hover:text-white dark:border-emerald-200 dark:bg-transparent dark:hover:bg-emerald-800 dark:hover:text-white sm:h-12',
      )}
    >
      {children}
    </Link>
  );
}

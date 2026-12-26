import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { FaGithub } from 'react-icons/fa6';
import { SiNpm } from 'react-icons/si';
import { cn } from '@/lib/cn';
import { FOOTER_NAV_GROUPS, GITHUB_REPO_URL, NPM_PACKAGE_URL } from '@/lib/site-nav';

async function copyrightYear(): Promise<number> {
  'use cache';
  cacheLife('max');
  return new Date().getFullYear();
}

export async function Footer({ className }: { className?: string }) {
  const year = await copyrightYear();
  return (
    <footer className={cn('border-t border-zinc-200 px-4 pt-12 pb-10 sm:px-6 dark:border-zinc-800', className)}>
      <div className='container mx-auto flex flex-col gap-10'>
        <div className='grid grid-cols-1 gap-10 lg:grid-cols-12'>
          <div className='flex flex-col gap-4 lg:col-span-4'>
            <Link href='/' className='flex w-fit flex-col items-start justify-center leading-[0.8] py-1 select-none'>
              <span className='text-[10px] font-black uppercase tracking-[0.45em] text-emerald-600/80 dark:text-emerald-400/80'>
                multiple
              </span>
              <span className='text-xl font-black tracking-tighter text-slate-900 dark:text-slate-100'>
                Cucumber<span className='text-emerald-500'>HTML</span>
              </span>
              <span className='text-[10px] font-black uppercase tracking-[0.62em] text-emerald-600/80 dark:text-emerald-400/80'>
                reporter
              </span>
            </Link>
            <p className='max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>
              Open-source Cucumber HTML reports for local runs, CI, and stakeholders. The core reporter stays MIT and
              free.
            </p>
            <div className='flex flex-wrap gap-3'>
              <Link
                href={GITHUB_REPO_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-600 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-emerald-400'
              >
                <FaGithub className='h-4 w-4' />
                GitHub
              </Link>
              <Link
                href={NPM_PACKAGE_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-sm font-semibold text-zinc-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-600 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-emerald-400'
              >
                <SiNpm className='h-4 w-4' />
                npm
              </Link>
            </div>
          </div>

          <div className='grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8'>
            {FOOTER_NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className='mb-3 text-xs font-bold uppercase tracking-[0.18em] text-zinc-500'>{group.title}</h2>
                <ul className='flex flex-col gap-2'>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className='text-sm font-medium text-zinc-600 transition-colors hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400'
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className='flex flex-col gap-2 border-t border-zinc-200 pt-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800'>
          <p>
            © {year}{' '}
            <Link
              href='https://www.wasiqbhamla.com/'
              target='_blank'
              rel='noopener noreferrer'
              className='hover:text-emerald-500 transition-colors'
            >
              Wasiq Bhamla
            </Link>
            . Open source under MIT License.
          </p>
          <p>Built for Cucumber JSON and Cucumber Messages NDJSON.</p>
        </div>
      </div>
    </footer>
  );
}

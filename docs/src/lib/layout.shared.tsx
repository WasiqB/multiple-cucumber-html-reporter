import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { CloudNavCta } from '@/components/cloud-nav-cta';
import { gitConfig } from './shared';
import { PRIMARY_NAV_LINKS } from './site-nav';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <div className='flex flex-col items-start justify-center leading-[0.8] py-1 select-none group cursor-default'>
          <span className='text-[10px] font-black uppercase tracking-[0.45em] text-emerald-600/80 dark:text-emerald-400/80 group-hover:text-emerald-500 transition-colors duration-300'>
            multiple
          </span>
          <span className='text-xl font-black tracking-tighter text-slate-900 dark:text-slate-100'>
            Cucumber<span className='text-emerald-500'>HTML</span>
          </span>
          <span className='text-[10px] font-black uppercase tracking-[0.62em] text-emerald-600/80 dark:text-emerald-400/80 group-hover:text-emerald-500 transition-colors duration-300'>
            reporter
          </span>
        </div>
      ),
      transparentMode: 'top',
    },
    links: PRIMARY_NAV_LINKS.map((link) =>
      link.href === '/cloud'
        ? {
            type: 'custom' as const,
            children: <CloudNavCta />,
          }
        : {
            text: link.label,
            url: link.href,
            active: link.href === '/docs' ? ('nested-url' as const) : ('url' as const),
          },
    ),
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}

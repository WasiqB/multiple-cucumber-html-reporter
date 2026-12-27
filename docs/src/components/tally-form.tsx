'use client';

import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { isTallyConfigured, toTallyEmbedUrl } from '@/lib/tally';

interface TallyFormProps {
  url: string;
  title: string;
  fallbackTitle: string;
  fallbackDescription: string;
  openLabel: string;
}

declare global {
  interface Window {
    Tally?: {
      loadEmbeds: () => void;
    };
  }
}

function loadTallyEmbeds() {
  window.Tally?.loadEmbeds();
}

export function TallyForm({ url, title, fallbackTitle, fallbackDescription, openLabel }: TallyFormProps) {
  const embedUrl = isTallyConfigured(url) ? toTallyEmbedUrl(url) : '';
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!embedUrl) return;
    setIsLoaded(false);
    loadTallyEmbeds();
  }, [embedUrl]);

  if (!embedUrl) {
    return (
      <div className='rounded-2xl border border-dashed border-emerald-500/30 bg-emerald-500/5 p-6 sm:p-8'>
        <h3 className='text-lg font-bold text-zinc-900 dark:text-zinc-50'>{fallbackTitle}</h3>
        <p className='mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{fallbackDescription}</p>
      </div>
    );
  }

  return (
    <div className='overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700'>
      <Script src='https://tally.so/widgets/embed.js' strategy='afterInteractive' onLoad={loadTallyEmbeds} />
      <div className='flex flex-col gap-3 border-b border-zinc-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
        <p className='text-sm font-semibold text-zinc-800'>{title}</p>
        <Link
          href={url}
          target='_blank'
          rel='noopener noreferrer'
          className={cn(
            buttonVariants({ size: 'sm' }),
            'bg-emerald-600 text-white hover:bg-emerald-700 hover:text-white',
          )}
        >
          {openLabel}
        </Link>
      </div>
      <div className='relative bg-white [color-scheme:light]'>
        {!isLoaded && (
          <p className='absolute inset-x-0 top-0 z-10 px-4 py-6 text-sm text-zinc-600'>
            Loading {title.toLowerCase()}…
          </p>
        )}
        <iframe
          title={title}
          src={embedUrl}
          className='min-h-[32rem] w-full bg-white'
          width='100%'
          height={512}
          onLoad={() => {
            setIsLoaded(true);
            loadTallyEmbeds();
          }}
        />
      </div>
    </div>
  );
}

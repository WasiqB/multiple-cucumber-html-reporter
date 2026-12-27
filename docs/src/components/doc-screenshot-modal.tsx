'use client';

import { X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface DocScreenshotModalProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex !== -1 && element.getAttribute('aria-hidden') !== 'true',
  );
}

export function DocScreenshotModal({ src, alt, width, height, caption }: DocScreenshotModalProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <figure className='my-6 flex w-full flex-col items-center'>
        <button
          ref={triggerRef}
          type='button'
          onClick={() => setOpen(true)}
          aria-label={`View full-size screenshot: ${alt}`}
          className='group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm transition hover:border-fd-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring'
        >
          {/* Remote CDN screenshots bypass the Next.js optimizer, which cannot fetch this host here. */}
          <img src={src} alt={alt} width={width} height={height} className='h-auto w-full' />
          <span className='pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-sm backdrop-blur-xs transition-opacity group-hover:opacity-100'>
            <ZoomIn className='size-3.5' aria-hidden='true' />
            Click to expand
          </span>
        </button>
        {caption ? (
          <figcaption className='mt-2 max-w-3xl text-center text-sm text-fd-muted-foreground'>{caption}</figcaption>
        ) : null}
      </figure>

      {open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={dialogRef}
              role='dialog'
              aria-modal='true'
              aria-label={alt}
              tabIndex={-1}
              className='fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6'
            >
              <button
                type='button'
                tabIndex={-1}
                aria-label='Close image preview'
                onClick={() => setOpen(false)}
                className='fixed inset-0 cursor-default bg-black/80 backdrop-blur-xs'
              />
              <div className='relative z-10 flex max-h-[92vh] w-full max-w-6xl flex-col items-center'>
                <button
                  ref={closeButtonRef}
                  type='button'
                  onClick={() => setOpen(false)}
                  aria-label='Close image preview'
                  className='absolute -top-2 right-0 z-20 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/75 text-white shadow-lg transition hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:-top-3 sm:-right-3'
                >
                  <X className='size-4' aria-hidden='true' />
                </button>
                <div className='max-h-[84vh] w-full overflow-auto rounded-xl border border-white/15 bg-fd-card shadow-2xl'>
                  <img src={src} alt={alt} width={width} height={height} className='h-auto w-full' />
                </div>
                {caption ? <p className='mt-3 max-w-3xl text-center text-sm text-white/90'>{caption}</p> : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

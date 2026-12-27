'use client';

import Link from 'next/link';

function closeMobileNav() {
  if (window.matchMedia('(min-width: 1024px)').matches) return;

  const header = document.getElementById('nd-nav');
  if (!header) return;

  const toggle = Array.from(header.querySelectorAll('button')).find((button) =>
    /toggle menu/i.test(button.getAttribute('aria-label') ?? ''),
  );
  if (!toggle) return;

  const isOpen =
    toggle.getAttribute('aria-expanded') === 'true' ||
    toggle.hasAttribute('data-panel-open') ||
    Boolean(header.querySelector('[data-open], [data-state="open"]'));

  if (isOpen) toggle.click();
}

export function CloudNavCta() {
  return (
    <Link
      href='/cloud'
      onClick={closeMobileNav}
      className='inline-flex h-9 items-center justify-center rounded-full bg-emerald-600 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500/70 max-lg:mt-2 max-lg:h-11 max-lg:w-full dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 dark:hover:text-emerald-950'
    >
      Cloud
    </Link>
  );
}

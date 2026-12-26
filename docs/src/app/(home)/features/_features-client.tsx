'use client';

import {
  BarChart3,
  Bug,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Globe,
  type LucideIcon,
  Mail,
  Maximize2,
  Palette,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { CtaBand, PrimaryCta, SecondaryCta, SectionHeading } from '@/components/marketing';
import { buttonVariants } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import imagesDataJson from '@/data/image-links.json';
import type { ImageLinks } from '@/data/types';
import { cn } from '@/lib/cn';

const heroData = {
  badge: 'Open Source Reporter',
  titleLine1: 'Powerful reporting for',
  titleLine2: 'modern BDD',
  description:
    'Discover the features that make Multiple Cucumber HTML Reporter the preferred reporter for engineering teams. Build trust through visibility.',
  primaryLink: { label: 'Install Library', url: '/docs/installation' },
  image: 'featureCharts1' as keyof ImageLinks,
};

interface FeatureItem {
  title: string;
  icon: LucideIcon;
  countLabel: string;
  pointers: string[];
  images: (keyof ImageLinks)[];
  imageLabels: string[];
}

const featuresData: { title: string; description: string; items: FeatureItem[] } = {
  title: 'Unmatched Capabilities',
  description: 'Deep dive into the specialized features that set us apart from standard reporters.',
  items: [
    {
      title: 'Rich Metadata and Environment Info',
      icon: SlidersHorizontal,
      countLabel: '2 views',
      pointers: [
        'Capture OS, Browser, and Device information automatically',
        'Custom metadata fields for CI/CD pipeline details',
        'Environment-specific tags and labels',
        'Automated platform detection',
      ],
      images: ['featureListMetadata', 'featureDetailMetadata'],
      imageLabels: ['Metadata on the features overview', 'Metadata on the feature detail page'],
    },
    {
      title: 'Interactive Analytics Dashboards',
      icon: BarChart3,
      countLabel: '4 views',
      pointers: [
        'Detailed pass/fail distribution charts',
        'Test performance trend analysis',
        'Detailed charts for features, scenarios and scenario steps',
        'OS, Browser, and Device-specific charts',
        'Top tags and slow steps featured charts',
        'Opt-in regex-based Error Bucketing donut charts on the dashboard and feature pages',
      ],
      images: ['featureCharts1', 'featureCharts2', 'featureDetailChart1', 'featureDetailChart2'],
      imageLabels: [
        'Dashboard charts (1)',
        'Dashboard charts (2)',
        'Feature detail charts (1)',
        'Feature detail charts (2)',
      ],
    },
    {
      title: 'Advanced Diagnostics',
      icon: Bug,
      countLabel: '7 views',
      pointers: [
        'Clean, formatted stack traces with syntax highlighting',
        'Attached screenshots and video capture on failure',
        'Attached logs for better debugging',
        'Step-by-step execution logs',
        'Error bucket badges on failed and ambiguous scenarios for faster failure triage',
        'Supports both Cucumber JSON and Cucumber Messages (NDJSON) with media externalization',
      ],
      images: [
        'scenarioSuccess',
        'attachErrorLog',
        'attachLog',
        'attachScreenshot',
        'attachJson',
        'attachVideo',
        'legacyAttachment',
      ],
      imageLabels: [
        'Passed scenario with steps',
        'Attached error details',
        'Attached log',
        'Attached screenshot',
        'Attached JSON',
        'Attached video',
        'Inline attachments',
      ],
    },
    {
      title: 'Rich and Detailed Feature and Scenario Tables',
      icon: Table2,
      countLabel: '2 views',
      pointers: [
        'Detailed tables for features and scenarios',
        'Easy-to-understand stats for every feature and scenario',
        'User-friendly filtering and sorting of records',
        'Quick navigation between features and scenarios',
      ],
      images: ['featureListTable', 'scenarioListTable'],
      imageLabels: ['Features table', 'Scenarios table'],
    },
    {
      title: 'Customize report to your Brand',
      icon: Palette,
      countLabel: '2 views',
      pointers: [
        'Customize the report title, subtitle, and footer',
        'Add your own brand logo alongside custom CSS and JavaScript',
        'Configure via the mchr CLI, config files, or interactive Config Builder',
      ],
      images: ['reportHeader', 'reportFooter'],
      imageLabels: ['Custom report header', 'Custom report footer'],
    },
    {
      title: 'Email-able Report',
      icon: Mail,
      countLabel: '1 view',
      pointers: [
        'Generate a standalone Email-able Report to share with stakeholders directly',
        'Includes feature and scenario summaries, slowest scenarios, and Error Buckets stat counters',
        'Respects your configured report language and always uses a light theme',
      ],
      images: ['emailableReport'],
      imageLabels: ['Email-able Report'],
    },
    {
      title: 'Localized Reports',
      icon: Globe,
      countLabel: '5 languages',
      pointers: [
        'Choose English (default), Spanish, French, Portuguese, or Arabic for report labels',
        'Arabic reports use a right-to-left layout',
        'The language setting applies to both the main report and the Email-able Report',
      ],
      images: ['featureListPage', 'featureListPageEs', 'featureListPagePt', 'featureListPageFr', 'featureListPageAr'],
      imageLabels: ['English', 'Spanish', 'Portuguese', 'French', 'Arabic'],
    },
  ],
};

const overviewFeatures = [
  {
    title: 'Error Bucketing',
    description: 'Opt-in regex buckets group related failures on the dashboard, feature pages, and Email-able Report.',
  },
  {
    title: 'Cucumber Messages',
    description: 'Ingest Cucumber Messages NDJSON or classic Cucumber JSON from any supported language binding.',
  },
  {
    title: 'Email-able Report',
    description:
      'Generate a standalone Email-able Report with summaries that stakeholders can open without the full dashboard.',
  },
  {
    title: 'mchr CLI',
    description:
      'Install the reporter globally and generate reports with mchr, including --messages and --email flags.',
  },
  {
    title: 'i18n',
    description:
      'English, Spanish, French, Portuguese, and Arabic report labels, with right-to-left layout for Arabic.',
  },
  {
    title: 'Custom metadata',
    description: 'Show browser, device, platform, CI details, and custom run data on every report.',
  },
  {
    title: 'Attachments',
    description: 'Keep screenshots, videos, logs, JSON, and HTML embeddings next to the steps that produced them.',
  },
  {
    title: 'Themes',
    description: 'Light and dark report themes, plus custom logos, titles, footers, CSS, and JavaScript.',
  },
];

const navButtonClass =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition-colors hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-emerald-400';

function FeaturePointers({ pointers, className }: { pointers: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-2.5', className)}>
      {pointers.map((pointer, idx) => (
        <li key={idx} className='flex items-start gap-2.5 text-zinc-600 dark:text-zinc-400'>
          <CheckCircle2 className='mt-0.5 h-4 w-4 shrink-0 text-emerald-500' />
          <span className='text-sm leading-relaxed'>{pointer}</span>
        </li>
      ))}
    </ul>
  );
}

interface PreviewStageProps {
  feature: FeatureItem;
  imageIndex: number;
  images: ImageLinks;
  onSelect: (index: number) => void;
  onStep: (delta: number) => void;
  onExpand: (opener: HTMLElement) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

function PreviewStage({ feature, imageIndex, images, onSelect, onStep, onExpand, onKeyDown }: PreviewStageProps) {
  const total = feature.images.length;
  const hasMultiple = total > 1;
  const label = feature.imageLabels[imageIndex] ?? `Screenshot ${imageIndex + 1}`;
  const thumbStripRef = useRef<HTMLDivElement>(null);

  // Keep the active thumbnail visible inside the horizontally scrollable strip.
  useEffect(() => {
    const strip = thumbStripRef.current;
    const active = strip?.querySelector<HTMLElement>(`[data-thumb-index="${imageIndex}"]`);
    if (!strip || !active) return;
    // The strip is `position: relative`, so `active.offsetLeft` is already strip-relative.
    const left = active.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollTo({ left: left - 8, behavior: 'smooth' });
    else if (right > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: right - strip.clientWidth + 8, behavior: 'smooth' });
    }
  }, [feature.title, imageIndex]);

  return (
    <section
      aria-label={`${feature.title} screenshots`}
      onKeyDown={onKeyDown}
      className='overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl sm:rounded-3xl dark:border-zinc-800 dark:bg-zinc-950'
    >
      {/* Stage top bar: caption, counter, navigation and expand */}
      <div className='flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5 sm:gap-3 sm:px-4 dark:border-zinc-800'>
        <div className='min-w-0'>
          <p className='truncate text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400'>
            {feature.title}
          </p>
          <p className='truncate text-sm font-medium text-zinc-800 dark:text-zinc-100' aria-live='polite'>
            {label}
          </p>
        </div>
        <div className='flex shrink-0 items-center gap-1.5 sm:gap-2'>
          {hasMultiple && (
            <>
              <button
                type='button'
                onClick={() => onStep(-1)}
                aria-label='Previous screenshot'
                className={navButtonClass}
              >
                <ChevronLeft className='size-4' />
              </button>
              <span className='min-w-12 rounded-full bg-zinc-100 px-2 py-1 text-center text-xs font-semibold tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'>
                {imageIndex + 1} / {total}
              </span>
              <button type='button' onClick={() => onStep(1)} aria-label='Next screenshot' className={navButtonClass}>
                <ChevronRight className='size-4' />
              </button>
            </>
          )}
          <button
            type='button'
            onClick={(event) => onExpand(event.currentTarget)}
            aria-label='View screenshot full size'
            className={navButtonClass}
          >
            <Maximize2 className='size-4' />
          </button>
        </div>
      </div>

      {/* Uncropped screenshot canvas */}
      <button
        type='button'
        onClick={(event) => onExpand(event.currentTarget)}
        aria-label={`Enlarge screenshot: ${label}`}
        className='group relative block w-full cursor-zoom-in bg-zinc-100/80 p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 sm:p-3 dark:bg-zinc-900/80'
      >
        <div className='relative aspect-16/10 w-full overflow-hidden rounded-lg border border-zinc-200 bg-white sm:rounded-xl dark:border-zinc-800 dark:bg-zinc-950'>
          <AnimatePresence mode='wait' initial={false}>
            <motion.div
              key={`${feature.title}-${imageIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className='absolute inset-0'
            >
              <Image
                src={images[feature.images[imageIndex]]}
                alt={`${feature.title} - ${label}`}
                fill
                sizes='(min-width: 1024px) 40rem, 100vw'
                className='object-contain'
              />
            </motion.div>
          </AnimatePresence>
          <span className='pointer-events-none absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-zinc-900/80 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
            <Maximize2 className='size-3' /> Enlarge
          </span>
        </div>
      </button>

      {/* Clickable thumbnail strip */}
      {hasMultiple && (
        <div
          ref={thumbStripRef}
          className='relative flex gap-2 overflow-x-auto border-t border-zinc-200 px-3 py-3 sm:px-4 dark:border-zinc-800'
        >
          {feature.images.map((img, idx) => {
            const isActive = idx === imageIndex;
            const thumbLabel = feature.imageLabels[idx] ?? `Screenshot ${idx + 1}`;
            return (
              <button
                key={img}
                type='button'
                data-thumb-index={idx}
                onClick={() => onSelect(idx)}
                aria-label={`Show screenshot ${idx + 1}: ${thumbLabel}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'group/thumb flex w-24 shrink-0 flex-col gap-1 rounded-lg border p-1 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:w-28',
                  isActive
                    ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/40 dark:bg-emerald-950/30'
                    : 'border-zinc-200 opacity-75 hover:border-emerald-500/40 hover:opacity-100 dark:border-zinc-800',
                )}
              >
                <span className='relative block aspect-16/10 w-full overflow-hidden rounded-md bg-zinc-100 dark:bg-zinc-900'>
                  <Image src={images[img]} alt='' fill sizes='7rem' className='object-contain' />
                </span>
                <span
                  className={cn(
                    'line-clamp-2 px-0.5 text-[10px] leading-tight font-medium sm:text-[11px]',
                    isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-500 dark:text-zinc-400',
                  )}
                >
                  {thumbLabel}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function FeaturesPageClient({ stats }: { stats: ReactNode }) {
  const images = imagesDataJson as ImageLinks;
  const items = featuresData.items;
  const [activeFeature, setActiveFeature] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const desktopTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);

  const feature = items[activeFeature];
  const total = feature.images.length;
  const label = feature.imageLabels[imageIndex] ?? `Screenshot ${imageIndex + 1}`;

  const selectFeature = useCallback((index: number) => {
    setActiveFeature(index);
    setImageIndex(0);
  }, []);

  const selectImage = useCallback(
    (index: number) => {
      setImageIndex(((index % total) + total) % total);
    },
    [total],
  );

  const stepImage = useCallback(
    (delta: number) => {
      setImageIndex((current) => (current + delta + total) % total);
    },
    [total],
  );

  const handleArrowKeys = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (total < 2) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepImage(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepImage(1);
      }
    },
    [stepImage, total],
  );

  // Left/Right arrow keys browse screenshots while the lightbox is open.
  useEffect(() => {
    if (!lightboxOpen || total < 2) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepImage(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepImage(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, stepImage, total]);

  // Keep the active mobile pill in view inside its scrollable bar.
  useEffect(() => {
    const pill = pillRefs.current[activeFeature];
    const bar = pill?.parentElement;
    if (!pill || !bar) return;
    bar.scrollTo({ left: pill.offsetLeft - bar.offsetLeft - 12, behavior: 'smooth' });
  }, [activeFeature]);

  // Arrow-key navigation for the feature tab lists (roving tabindex pattern):
  // Left/Right for the horizontal mobile pills, Up/Down for the vertical desktop list.
  const handleFeatureTabKeys =
    (orientation: 'horizontal' | 'vertical') => (event: KeyboardEvent<HTMLButtonElement>) => {
      const [prevKey, nextKey] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
      const count = items.length;
      let next: number | null = null;
      if (event.key === nextKey) next = (activeFeature + 1) % count;
      else if (event.key === prevKey) next = (activeFeature - 1 + count) % count;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = count - 1;
      if (next === null) return;
      event.preventDefault();
      selectFeature(next);
      const refs = orientation === 'horizontal' ? pillRefs : desktopTabRefs;
      refs.current[next]?.focus();
    };

  const openLightbox = (opener: HTMLElement) => {
    lightboxOpenerRef.current = opener;
    setLightboxOpen(true);
  };

  // The lightbox has no registered DialogTrigger, so return focus to whichever
  // control (expand button or screenshot) opened it.
  const restoreLightboxFocus = (event: Event) => {
    const opener = lightboxOpenerRef.current;
    if (opener?.isConnected) {
      event.preventDefault();
      opener.focus();
    }
  };

  const stageProps: PreviewStageProps = {
    feature,
    imageIndex,
    images,
    onSelect: selectImage,
    onStep: stepImage,
    onExpand: openLightbox,
    onKeyDown: handleArrowKeys,
  };

  return (
    <div className='flex flex-col gap-16 overflow-x-clip pb-16 md:gap-20 md:pb-20'>
      {/* Hero Section */}
      <section className='pt-10 sm:pt-16 md:pt-28 lg:pt-32 px-3 sm:px-6'>
        <div className='container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center'>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className='flex flex-col gap-5 sm:gap-6'
          >
            {heroData.badge && (
              <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold w-fit border border-emerald-500/20 uppercase tracking-wider'>
                {heroData.badge}
              </div>
            )}
            <h1 className='text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight text-balance'>
              {heroData.titleLine1 || 'Powerful reporting for'} <br className='hidden md:block' />
              {heroData.titleLine2 || 'modern BDD'}
            </h1>
            <p className='text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed mt-1 sm:mt-2'>
              {heroData.description}
            </p>
            <div className='flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mt-2 sm:mt-4'>
              {heroData.primaryLink && (
                <Link
                  href={heroData.primaryLink.url}
                  className={cn(
                    buttonVariants({ size: 'default' }),
                    'bg-emerald-700 hover:bg-emerald-800 text-white hover:text-white rounded-full px-6 sm:px-8 h-11 sm:h-12 text-sm sm:text-base font-bold transition-all shadow-lg w-full sm:w-auto justify-center',
                  )}
                >
                  {heroData.primaryLink.label}
                </Link>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className='relative'
          >
            <div className='absolute -inset-4 bg-sky-500/10 blur-3xl rounded-full opacity-50' />
            <div className='relative rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden aspect-4/3'>
              <Image
                src={images[heroData.image]}
                alt='Analytics Dashboard'
                width={2070}
                height={1552}
                priority
                className='object-cover w-full h-full filter brightness-90 contrast-125'
              />
              <div className='absolute inset-0 bg-linear-to-tr from-emerald-900/40 to-transparent' />
            </div>
          </motion.div>
        </div>
      </section>

      {stats}

      <section className='container mx-auto px-4 sm:px-6'>
        <SectionHeading
          eyebrow='At a glance'
          title='The reporting features teams use every day'
          description='Scan the core capabilities first, then open a feature below to inspect screenshots.'
        />
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {overviewFeatures.map((item) => (
            <article
              key={item.title}
              className='rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950'
            >
              <h3 className='mb-2 font-bold'>{item.title}</h3>
              <p className='text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Feature Showcase */}
      <section className='container mx-auto px-3 sm:px-6 max-w-7xl py-8 sm:py-12'>
        <div className='text-center mb-8 sm:mb-12'>
          <h2 className='text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-6'>{featuresData.title}</h2>
          <p className='text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto'>
            {featuresData.description}
          </p>
        </div>

        {/* Mobile & tablet: scrollable feature pills, details, then the preview stage */}
        <div className='flex flex-col gap-4 lg:hidden'>
          <div
            role='tablist'
            aria-label='Features'
            className='-mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-2 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          >
            {items.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeFeature;
              return (
                <button
                  key={item.title}
                  ref={(el) => {
                    pillRefs.current[idx] = el;
                  }}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectFeature(idx)}
                  onKeyDown={handleFeatureTabKeys('horizontal')}
                  className={cn(
                    'flex shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
                    isActive
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-md dark:border-emerald-500 dark:bg-emerald-500 dark:text-emerald-950'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300',
                  )}
                >
                  <Icon className='size-4' />
                  {item.title}
                </button>
              );
            })}
          </div>

          <div className='rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/40'>
            <AnimatePresence mode='wait' initial={false}>
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <div className='mb-3 flex items-center justify-between gap-3'>
                  <h3 className='text-lg font-bold text-zinc-900 sm:text-xl dark:text-zinc-50'>{feature.title}</h3>
                  <span className='shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                    {feature.countLabel}
                  </span>
                </div>
                <FeaturePointers pointers={feature.pointers} />
              </motion.div>
            </AnimatePresence>
          </div>

          <PreviewStage {...stageProps} />
        </div>

        {/* Desktop: feature list on the left, sticky preview stage on the right */}
        <div className='hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-8'>
          <div
            role='tablist'
            aria-orientation='vertical'
            aria-label='Features'
            className='flex flex-col gap-2.5 lg:col-span-5'
          >
            {items.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeFeature;
              return (
                <div
                  key={item.title}
                  className={cn(
                    'relative overflow-hidden rounded-2xl border transition-colors',
                    isActive
                      ? 'border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-zinc-200 bg-white hover:border-emerald-500/30 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900/60',
                  )}
                >
                  <span
                    aria-hidden='true'
                    className={cn(
                      'absolute inset-y-0 left-0 w-1 bg-emerald-500 transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <button
                    ref={(el) => {
                      desktopTabRefs.current[idx] = el;
                    }}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectFeature(idx)}
                    onKeyDown={handleFeatureTabKeys('vertical')}
                    className='flex w-full items-center gap-3 px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500'
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors',
                        isActive
                          ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-emerald-950'
                          : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
                      )}
                    >
                      <Icon className='size-4.5' />
                    </span>
                    <span
                      className={cn(
                        'flex-1 text-base font-bold transition-colors',
                        isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-zinc-800 dark:text-zinc-100',
                      )}
                    >
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        isActive
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                          : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
                      )}
                    >
                      {item.countLabel}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        key='pointers'
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className='overflow-hidden'
                      >
                        <FeaturePointers pointers={item.pointers} className='px-4 pt-0.5 pb-4 pl-16' />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className='lg:sticky lg:top-24 lg:col-span-7'>
            <PreviewStage {...stageProps} />
          </div>
        </div>
      </section>

      {/* Screenshot lightbox with prev/next navigation */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          onCloseAutoFocus={restoreLightboxFocus}
          className='flex h-[92vh] max-w-[96vw] flex-col gap-0 overflow-hidden border-none bg-zinc-950/95 p-0 text-white shadow-2xl ring-0 sm:max-w-[96vw] [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/10'
        >
          <div className='flex items-center gap-3 border-b border-white/10 py-3 pr-14 pl-4 sm:pl-6'>
            <div className='min-w-0 flex-1'>
              <DialogTitle className='truncate text-sm font-semibold text-white sm:text-base'>
                {feature.title}
              </DialogTitle>
              <DialogDescription className='truncate text-xs text-zinc-300 sm:text-sm'>{label}</DialogDescription>
            </div>
            {total > 1 && (
              <div className='flex shrink-0 items-center gap-2'>
                <button
                  type='button'
                  onClick={() => stepImage(-1)}
                  aria-label='Previous screenshot'
                  className='inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'
                >
                  <ChevronLeft className='size-4' />
                </button>
                <span className='min-w-12 rounded-full bg-white/10 px-2 py-1 text-center text-xs font-semibold tabular-nums'>
                  {imageIndex + 1} / {total}
                </span>
                <button
                  type='button'
                  onClick={() => stepImage(1)}
                  aria-label='Next screenshot'
                  className='inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400'
                >
                  <ChevronRight className='size-4' />
                </button>
              </div>
            )}
          </div>

          <div className='relative min-h-0 flex-1 p-2 sm:p-6'>
            <AnimatePresence mode='wait' initial={false}>
              <motion.div
                key={`lb-${feature.title}-${imageIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className='absolute inset-2 sm:inset-6'
              >
                <Image
                  src={images[feature.images[imageIndex]]}
                  alt={`${feature.title} - ${label}`}
                  fill
                  sizes='96vw'
                  className='object-contain'
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {total > 1 && (
            <div className='flex flex-wrap items-center justify-center gap-1.5 border-t border-white/10 px-4 py-3'>
              {feature.images.map((img, idx) => {
                const isActive = idx === imageIndex;
                return (
                  <button
                    key={img}
                    type='button'
                    onClick={() => selectImage(idx)}
                    aria-label={`Show screenshot ${idx + 1}: ${feature.imageLabels[idx] ?? idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400',
                      isActive ? 'bg-emerald-500 text-emerald-950' : 'bg-white/10 text-zinc-300 hover:bg-white/20',
                    )}
                  >
                    {feature.imageLabels[idx] ?? idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CtaBand
        title='Ready to generate clearer reports?'
        description='Start with the docs, or build a config file and run mchr against your Cucumber results.'
      >
        <PrimaryCta href='/docs'>Get Started</PrimaryCta>
        <SecondaryCta href='/config-builder'>Open Config Builder</SecondaryCta>
      </CtaBand>
    </div>
  );
}

'use client';

import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import { Bug, CurlyBraces, Languages, Mail, MessageSquare, MonitorPlay, Palette, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { FaGithub } from 'react-icons/fa6';
import { CtaBand, PrimaryCta, SecondaryCta, SectionHeading } from '@/components/marketing';
import { buttonVariants } from '@/components/ui/button';
import imagesDataJson from '@/data/image-links.json';
import type { ImageLinks } from '@/data/types';
import { cn } from '@/lib/cn';

const images = imagesDataJson as ImageLinks;

const highlights = [
  {
    icon: MonitorPlay,
    title: 'Interactive HTML reports',
    description: 'Dashboards, feature tables, charts, filters, and scenario details your team can actually scan.',
    image: images.featureListPage,
    alt: 'Interactive Cucumber HTML report dashboard',
  },
  {
    icon: Mail,
    title: 'Email-able Report',
    description:
      'A standalone Email-able Report you can send to stakeholders, with summaries and Error Buckets counters.',
    image: images.emailableReport,
    alt: 'Email-able Report summary',
  },
  {
    icon: Bug,
    title: 'Error Bucketing',
    description: 'Opt-in regex buckets group related failures on the dashboard, feature pages, and Email-able Report.',
    image: images.featureCharts1,
    alt: 'Dashboard charts including Error Bucketing',
  },
  {
    icon: CurlyBraces,
    title: 'Cucumber Messages',
    description: 'Read Cucumber JSON or Cucumber Messages NDJSON, including media attachments from modern formatters.',
    image: images.featureDetailPage,
    alt: 'Feature detail page generated from Cucumber results',
  },
];

const extras = [
  {
    icon: Terminal,
    title: 'mchr CLI',
    description: 'Install the reporter, drop in a config file, and generate reports with a single mchr command.',
  },
  {
    icon: Languages,
    title: 'Localized reports',
    description: 'English, Spanish, French, Portuguese, or Arabic labels, with a right-to-left layout for Arabic.',
  },
  {
    icon: Palette,
    title: 'Themes and branding',
    description: 'Light and dark themes, custom logos, titles, footers, CSS, and JavaScript.',
  },
  {
    icon: MessageSquare,
    title: 'Attachments and metadata',
    description: 'Screenshots, videos, logs, JSON, custom metadata, and custom run data on every report.',
  },
];

export default function HomePageClient({
  version,
  stats,
  sponsors,
}: {
  version: string;
  stats: ReactNode;
  sponsors: ReactNode;
}) {
  return (
    <div className='flex flex-col gap-16 overflow-x-hidden pb-16 md:gap-20 md:pb-20'>
      <section className='relative px-4 pt-12 sm:px-6 sm:pt-16 md:pt-24'>
        <div className='container mx-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-2'>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className='flex flex-col gap-5'
          >
            <div className='inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400'>
              <span className='h-2 w-2 animate-pulse rounded-full bg-emerald-500' />
              Released!! Version {version}
            </div>
            <h1 className='text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl'>
              Cucumber reports your team can{' '}
              <span className='bg-linear-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent'>
                open, share, and trust
              </span>
            </h1>
            <p className='max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400'>
              Turn Cucumber JSON and Cucumber Messages into interactive HTML reports and a standalone Email-able Report.
              Start with the mchr CLI, keep the workflow in CI, and share results without digging through logs.
            </p>
            <div className='max-w-xl overflow-x-auto'>
              <DynamicCodeBlock
                lang='bash'
                code='npm install multiple-cucumber-html-reporter --global'
                options={{ themes: { light: 'github-light', dark: 'github-dark' } }}
              />
            </div>
            <div className='flex flex-col gap-3 sm:flex-row sm:flex-wrap'>
              <Link
                href='/docs'
                className={cn(
                  buttonVariants({ size: 'default' }),
                  'h-11 justify-center rounded-full bg-emerald-600 px-6 font-bold text-white hover:bg-emerald-700 hover:text-white sm:h-12',
                )}
              >
                Read the Docs
              </Link>
              <Link
                href='/showcase'
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'default' }),
                  'h-11 justify-center rounded-full px-6 font-semibold sm:h-12',
                )}
              >
                View Showcase
              </Link>
              <Link
                href='/cloud'
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'default' }),
                  'h-11 justify-center rounded-full border border-zinc-200 bg-zinc-100 px-6 font-semibold sm:h-12 dark:border-zinc-800 dark:bg-zinc-900',
                )}
              >
                Join Cloud Waitlist
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className='relative'
          >
            <div className='absolute -inset-4 rounded-full bg-emerald-500/20 opacity-50 blur-3xl' />
            <div className='relative overflow-hidden rounded-2xl border border-zinc-200 bg-white/60 p-1 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950/50'>
              <Image
                src={images.featureListPage}
                alt='Cucumber Report Dashboard'
                width={800}
                height={500}
                className='h-auto w-full rounded-xl object-contain'
                priority
              />
            </div>
          </motion.div>
        </div>
      </section>

      {stats}

      <section className='container mx-auto px-4 sm:px-6'>
        <SectionHeading
          eyebrow='Quick start'
          title='Generate a report with mchr'
          description='Install the CLI, add a config file, and run mchr. The same flow works for local runs and CI.'
        />
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          {[
            {
              step: '1',
              title: 'Install the CLI',
              code: 'npm install multiple-cucumber-html-reporter --global',
            },
            {
              step: '2',
              title: 'Point it at your results',
              code: `# .multiple-cucumber-html-reporter.yml\njsonDir: reports/\nreportPath: reports/html/\nemailReport: true`,
            },
            {
              step: '3',
              title: 'Run mchr',
              code: 'mchr\n# or read Cucumber Messages\nmchr --messages',
            },
          ].map((item) => (
            <div
              key={item.step}
              className='rounded-2xl border border-zinc-200 bg-zinc-50/60 p-5 dark:border-zinc-800 dark:bg-zinc-900/40'
            >
              <div className='mb-3 flex items-center gap-3'>
                <span className='flex size-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'>
                  {item.step}
                </span>
                <h3 className='font-bold'>{item.title}</h3>
              </div>
              <div className='overflow-x-auto'>
                <DynamicCodeBlock
                  lang={item.step === '2' ? 'yaml' : 'bash'}
                  code={item.code}
                  options={{ themes: { light: 'github-light', dark: 'github-dark' } }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className='mt-6 text-center'>
          <Link
            href='/how-it-works'
            className='text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400'
          >
            See the full workflow →
          </Link>
        </div>
      </section>

      <section className='container mx-auto px-4 sm:px-6'>
        <SectionHeading
          eyebrow='What you get'
          title='HTML reports and an Email-able Report'
          description='Share a rich dashboard with engineers, then send a compact Email-able Report to stakeholders.'
        />
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className='overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950'
              >
                <div className='relative aspect-16/10 bg-zinc-100 dark:bg-zinc-900'>
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes='(min-width: 1024px) 40rem, 100vw'
                    className='object-contain p-3'
                  />
                </div>
                <div className='p-5 sm:p-6'>
                  <div className='mb-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-400'>
                    <Icon className='h-5 w-5' />
                    <h3 className='text-lg font-bold text-zinc-900 dark:text-zinc-50'>{item.title}</h3>
                  </div>
                  <p className='text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {extras.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className='rounded-2xl border border-zinc-200 bg-zinc-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/40'
              >
                <Icon className='mb-3 h-5 w-5 text-emerald-500' />
                <h3 className='mb-2 font-bold'>{item.title}</h3>
                <p className='text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{item.description}</p>
              </div>
            );
          })}
        </div>
        <div className='mt-6 text-center'>
          <Link href='/features' className='text-sm font-bold text-emerald-600 hover:underline dark:text-emerald-400'>
            Browse every feature →
          </Link>
        </div>
      </section>

      {sponsors}

      <section className='container mx-auto px-4 sm:px-6'>
        <SectionHeading
          title='Stay close to the project'
          description='Read the docs, see real reports, or help shape Cloud Reports while the core reporter stays MIT and free.'
        />
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          {[
            {
              title: 'Star on GitHub',
              description: 'Follow releases and support the open-source reporter.',
              href: 'https://github.com/WasiqB/multiple-cucumber-html-reporter',
              label: 'Open GitHub',
              icon: <FaGithub className='h-5 w-5' />,
            },
            {
              title: 'Join the community',
              description: 'Ask questions in Discussions, Discord, or the contributing guide.',
              href: '/community',
              label: 'Visit Community',
            },
            {
              title: 'Cloud Reports waitlist',
              description: 'Tell us what hosted sharing, history, and integrations your team needs.',
              href: '/cloud',
              label: 'Open Cloud page',
            },
          ].map((item) => (
            <div
              key={item.title}
              className='flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950'
            >
              <h3 className='mb-2 text-lg font-bold'>{item.title}</h3>
              <p className='mb-5 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400'>{item.description}</p>
              <Link
                href={item.href}
                className={cn(buttonVariants({ variant: 'outline' }), 'h-10 justify-center rounded-full font-semibold')}
              >
                {item.icon}
                {item.label}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <CtaBand
        title='Ready to generate your first report?'
        description='Start with the docs, inspect a sample workflow, or join the Cloud Reports waitlist.'
      >
        <PrimaryCta href='/docs'>Get Started</PrimaryCta>
        <SecondaryCta href='/showcase'>See Showcase</SecondaryCta>
        <SecondaryCta href='/cloud'>Join Waitlist</SecondaryCta>
      </CtaBand>
    </div>
  );
}

import type { Metadata } from 'next';
import { ProjectStatsSection } from '@/components/project-stats-section';
import { SponsorsSection } from '@/components/sponsors-section';
import { absoluteUrl, baseUrl, getReporterVersion, siteUrl } from '@/lib/shared';
import HomePageClient from './_home-client';

const homeTitle = 'Multiple Cucumber HTML Reporter — Cucumber HTML Reports & Dashboard';
const homeDescription =
  'Generate beautiful, interactive HTML reports for Cucumber. Features include shareable email reports, multi-language support, and deep BDD insights.';

export const metadata: Metadata = {
  title: {
    absolute: homeTitle,
  },
  description: homeDescription,
  alternates: {
    canonical: absoluteUrl('/'),
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: absoluteUrl('/'),
  },
  twitter: {
    title: homeTitle,
    description: homeDescription,
  },
};

export default function HomePage() {
  const version = getReporterVersion();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}#website`,
        name: 'Multiple Cucumber HTML Reporter',
        alternateName: ['multiple-cucumber-html-reporter', 'MCHR'],
        url: siteUrl,
        description: homeDescription,
      },
      {
        '@type': 'Organization',
        '@id': `${siteUrl}#organization`,
        name: 'Multiple Cucumber HTML Reporter',
        url: siteUrl,
        logo: new URL('/images/logo.png', baseUrl).toString(),
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}#software`,
        name: 'Multiple Cucumber HTML Reporter',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Cross-platform (Node.js)',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        codeRepository: 'https://github.com/WasiqB/multiple-cucumber-html-reporter',
        url: 'https://www.multiple-cucumber-html-reporter.com/',
        author: {
          '@type': 'Person',
          name: 'Wasiq Bhamla',
          url: 'https://github.com/WasiqB',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}#primary-nav`,
        name: 'Main Navigation',
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: [
          {
            '@type': 'SiteNavigationElement',
            position: 1,
            name: 'Documentation',
            description: 'Comprehensive guides, CLI setup, and framework integrations.',
            url: new URL('/docs', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 2,
            name: 'Features',
            description: 'Rich metadata, visual analytics, charts, attachments, and Email-able Report.',
            url: new URL('/features', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 3,
            name: 'How It Works',
            description: 'Learn how Multiple Cucumber HTML Reporter turns Cucumber JSON outputs into visual reports.',
            url: new URL('/how-it-works', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 4,
            name: 'Installation',
            description: 'Step-by-step installation instructions for npm, pnpm, and yarn.',
            url: new URL('/docs/installation', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 5,
            name: 'CLI',
            description: 'Command line interface configuration and usage options.',
            url: new URL('/docs/cli', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 6,
            name: 'Config Generator',
            description:
              'Update the config file as per your requirements and copy the config file snipper or simply download the file.',
            url: new URL('/config-builder', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 7,
            name: 'Showcase',
            description: 'Companies, organizations, and open-source projects using Multiple Cucumber HTML Reporter.',
            url: new URL('/showcase', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 8,
            name: 'Community',
            description: 'Connect on Discord, GitHub Discussions, and contribute.',
            url: new URL('/community', baseUrl).toString(),
          },
          {
            '@type': 'SiteNavigationElement',
            position: 9,
            name: 'Cloud Reports',
            description: 'Join the Cloud Reports waitlist and share feedback through the user survey.',
            url: new URL('/cloud', baseUrl).toString(),
          },
        ],
      },
    ],
  };

  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomePageClient version={version} stats={<ProjectStatsSection />} sponsors={<SponsorsSection />} />
    </>
  );
}

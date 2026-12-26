import { execFileSync } from 'node:child_process';
import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/shared';
import { source } from '@/lib/source';

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;

const marketingPages: Array<{
  path: string;
  files: string[];
  priority: number;
  changeFrequency: ChangeFrequency;
}> = [
  {
    path: '/',
    files: ['src/app/(home)/page.tsx'],
    priority: 1,
    changeFrequency: 'weekly',
  },
  {
    path: '/docs',
    files: ['content/docs/(latest)/index.mdx'],
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/docs/installation',
    files: ['content/docs/(latest)/installation.mdx'],
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/features',
    files: ['src/app/(home)/features/layout.tsx', 'src/app/(home)/features/_features-client.tsx'],
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/cloud',
    files: ['src/app/(home)/cloud/page.tsx'],
    priority: 0.9,
    changeFrequency: 'weekly',
  },
  {
    path: '/how-it-works',
    files: ['src/app/(home)/how-it-works/page.tsx'],
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/config-builder',
    files: ['src/app/(home)/config-builder/page.tsx'],
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/showcase',
    files: ['src/app/(home)/showcase/page.tsx'],
    priority: 0.8,
    changeFrequency: 'weekly',
  },
  {
    path: '/community',
    files: ['src/app/(home)/community/page.tsx'],
    priority: 0.7,
    changeFrequency: 'monthly',
  },
  {
    path: '/sponsors',
    files: ['src/app/(home)/sponsors/page.tsx', 'src/app/(home)/sponsors/_sponsors-client.tsx'],
    priority: 0.6,
    changeFrequency: 'monthly',
  },
];

const workingTreeLastModified = new Date('2026-12-26T13:23:16.000Z');

function lastModifiedFor(files: string[]): Date {
  let latest: Date | undefined;

  for (const file of files) {
    try {
      const gitDate = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
        encoding: 'utf8',
        cwd: process.cwd(),
      }).trim();
      if (!gitDate) continue;
      const parsed = new Date(gitDate);
      if (!latest || parsed > latest) latest = parsed;
    } catch {
      // Git history is optional during local sitemap generation.
    }
  }

  if (!latest || workingTreeLastModified > latest) return workingTreeLastModified;
  return latest;
}

function docsSitemapMeta(pageUrl: string): { priority: number; changeFrequency: ChangeFrequency } {
  if (pageUrl === '/docs' || pageUrl === '/docs/installation') {
    return { priority: 0.9, changeFrequency: 'weekly' };
  }
  if (
    pageUrl === '/docs/usage' ||
    pageUrl === '/docs/options' ||
    pageUrl === '/docs/error-bucketing' ||
    pageUrl === '/docs/faq' ||
    pageUrl === '/docs/frameworks' ||
    pageUrl.startsWith('/docs/frameworks/')
  ) {
    return { priority: 0.8, changeFrequency: 'weekly' };
  }
  if (pageUrl === '/docs/v3' || pageUrl.startsWith('/docs/v3/')) {
    return { priority: 0.6, changeFrequency: 'monthly' };
  }
  return { priority: 0.7, changeFrequency: 'weekly' };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const marketingUrls = new Set(marketingPages.map((page) => page.path));
  const docsItems = source.getPages().flatMap((page) => {
    if (page.type === 'openapi') return [];
    if (marketingUrls.has(page.url) && page.url !== '/docs' && page.url !== '/docs/installation') return [];

    const { priority, changeFrequency } = docsSitemapMeta(page.url);
    return [
      {
        url: absoluteUrl(page.url),
        lastModified: page.data.lastModified,
        changeFrequency,
        priority,
      } satisfies MetadataRoute.Sitemap[number],
    ];
  });

  const marketingItems = marketingPages
    .filter((page) => page.path !== '/docs' && page.path !== '/docs/installation')
    .map((page) => ({
      url: absoluteUrl(page.path),
      lastModified: lastModifiedFor(page.files),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    }));

  const docsByUrl = new Map(docsItems.map((item) => [item.url, item]));
  const prioritizedDocs = ['/docs', '/docs/installation'].flatMap((pagePath) => {
    const item = docsByUrl.get(absoluteUrl(pagePath));
    return item ? [item] : [];
  });
  const remainingDocs = docsItems.filter(
    (item) => item.url !== absoluteUrl('/docs') && item.url !== absoluteUrl('/docs/installation'),
  );

  return [...marketingItems.slice(0, 1), ...prioritizedDocs, ...marketingItems.slice(1), ...remainingDocs];
}

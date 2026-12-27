import { type InferPageType, llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineDocs } from 'fumadocs-mdx/macro';
import imageLinksJson from '@/data/image-links.json';
import type { ImageLinks } from '@/data/types';
import { docsContentRoute, docsImageRoute, docsRoute } from './shared';

const imageLinks = imageLinksJson as ImageLinks;

function screenshotsToMarkdown(text: string): string {
  return text.replace(
    /<DocScreenshot\s+name="([^"]+)"\s+alt="([^"]+)"(?:\s+caption="([^"]*)")?\s*\/>/g,
    (_match, name: string, alt: string, caption?: string) => {
      const url = name in imageLinks ? imageLinks[name as keyof ImageLinks] : '';
      return caption ? `![${alt}](${url})\n\n${caption}` : `![${alt}](${url})`;
    },
  );
}

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    lastModified: true,
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

export function getPageImage(page: InferPageType<typeof source>) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: `${docsImageRoute}/${segments.join('/')}`,
  };
}

export function getPageMarkdownUrl(page: InferPageType<typeof source>) {
  const segments = [...page.slugs, 'content.md'];

  return {
    segments,
    url: `${docsContentRoute}/${segments.join('/')}`,
  };
}

export const docsLlms = llms(source, {
  // Root folders are sections by default, which would emit /docs/llms-full.txt
  // and /docs/v3/llms-full.txt. Those section files are not served.
  section: () => false,
  renderPage: async (page) => `# ${page.data.title} (${page.url})
${screenshotsToMarkdown(await page.data.getText('processed'))}`,
});

export type Page = (typeof source)['$inferPage'];
export type Meta = (typeof source)['$inferMeta'];

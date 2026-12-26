import imageLinksJson from '@/data/image-links.json';
import type { ImageLinks } from '@/data/types';

const imageLinks = imageLinksJson as ImageLinks;

export type DocScreenshotName = keyof typeof imageLinks;

const screenshotSize: Record<DocScreenshotName, { width: number; height: number }> = {
  featureListMetadata: { width: 1314, height: 191 },
  featureCharts1: { width: 1301, height: 737 },
  featureCharts2: { width: 1302, height: 438 },
  featureListTable: { width: 1308, height: 378 },
  featureListPage: { width: 1905, height: 1939 },
  featureDetailMetadata: { width: 1298, height: 453 },
  featureDetailChart1: { width: 1323, height: 745 },
  featureDetailChart2: { width: 1314, height: 374 },
  featureDetailPage: { width: 1905, height: 2783 },
  scenarioListTable: { width: 1368, height: 872 },
  scenarioSuccess: { width: 1301, height: 606 },
  scenarioFailed: { width: 1313, height: 861 },
  scenarioPending: { width: 1303, height: 341 },
  scenarioUndefined: { width: 1287, height: 338 },
  scenarioAmbiguous: { width: 1302, height: 509 },
  attachErrorLog: { width: 917, height: 277 },
  attachLog: { width: 925, height: 216 },
  attachScreenshot: { width: 920, height: 635 },
  attachJson: { width: 917, height: 271 },
  attachVideo: { width: 919, height: 291 },
  reportHeader: { width: 1363, height: 92 },
  reportFooter: { width: 1367, height: 64 },
  legacyAttachment: { width: 1346, height: 801 },
  emailableReport: { width: 1905, height: 1284 },
  featureListPageEs: { width: 1905, height: 1939 },
  featureListPagePt: { width: 1905, height: 1939 },
  featureListPageFr: { width: 1905, height: 1939 },
  featureListPageAr: { width: 1905, height: 1939 },
};

export function getDocScreenshotUrl(name: DocScreenshotName): string {
  return imageLinks[name];
}

export function DocScreenshot({ name, alt, caption }: { name: DocScreenshotName; alt: string; caption?: string }) {
  const { width, height } = screenshotSize[name];

  return (
    <figure className='my-6 flex w-full flex-col items-center'>
      <a
        href={imageLinks[name]}
        target='_blank'
        rel='noreferrer'
        className='block w-full overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm'
      >
        {/* Remote CDN screenshots bypass the Next.js optimizer, which cannot fetch this host here. */}
        <img src={imageLinks[name]} alt={alt} width={width} height={height} className='h-auto w-full' />
      </a>
      {caption ? (
        <figcaption className='mt-2 max-w-3xl text-center text-sm text-fd-muted-foreground'>{caption}</figcaption>
      ) : null}
    </figure>
  );
}

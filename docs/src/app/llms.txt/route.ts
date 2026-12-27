import { docsLlms } from '@/lib/source';

const siteSummary =
  'Multiple Cucumber HTML Reporter generates interactive Cucumber HTML reports from Cucumber Messages NDJSON and legacy JSON. It includes the mchr CLI, Error Bucketing, an Email-able Report, and a Cloud Reports waitlist at /cloud.';

const keyPages = `## Key pages

- [Features](/features): Rich metadata, visual analytics, charts, attachments, Error Bucketing, Cucumber Messages, and Email-able Report.
- [How It Works](/how-it-works): How Cucumber JSON and Cucumber Messages become interactive HTML reports and an Email-able Report.
- [Config Builder](/config-builder): Generate a reporter config file from the available options.
- [Cloud Reports](/cloud): Join the Cloud Reports waitlist and share feedback through the user survey.
- [Showcase](/showcase): Companies, organizations, and open-source projects using Multiple Cucumber HTML Reporter.`;

function toMarkdownDocLinks(index: string): string {
  return index.replace(/\]\((\/docs(?:\/[^)\s]*)?)\)/g, (_match, href: string) => {
    if (href.endsWith('.md') || href.endsWith('.txt')) return `](${href})`;
    return `](${href}.md)`;
  });
}

export async function GET() {
  const served = await docsLlms.serve('/llms.txt');
  const docsIndex = toMarkdownDocLinks(served ? await served.text() : docsLlms.index());
  const body = `# Multiple Cucumber HTML Reporter

> ${siteSummary}

${keyPages}

${docsIndex.trim()}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

import path from 'node:path';
import fs from 'fs-extra';
import { generate } from '@/generate-report.js';

const tempRoot = path.resolve(process.cwd(), './.tmp/xss-report');
const jsonDir = path.join(tempRoot, 'json');
const reportPath = path.join(tempRoot, 'report');
const plainJsonDir = path.join(tempRoot, 'plain-json');
const plainReportPath = path.join(tempRoot, 'plain-report');

const FEATURE_NAME = `<img src=x onerror=alert('feature-name')>`;
const FEATURE_DESCRIPTION = `<img src=x onerror=alert('feature-desc')>`;
const FEATURE_TAG = `<img src=x onerror=alert('feature-tag')>`;
const SCENARIO_NAME = `<img src=x onerror=alert('scenario-name')>`;
const SCENARIO_DESCRIPTION = `line one\n<img src=x onerror=alert('scenario-desc')>`;
const SCENARIO_TAG = `<img src=x onerror=alert('scenario-tag')>`;
const STEP_KEYWORD = `<img src=x onerror=alert('keyword')>`;
const STEP_NAME = `<img src=x onerror=alert('step-name')>`;
const TABLE_HEADER = `<img src=x onerror=alert('table-header')>`;
const TABLE_CELL = `<img src=x onerror=alert('table-cell')>`;
const ERROR_MESSAGE = `<img src=x onerror=alert('error')>`;
const DOC_STRING = `<img src=x onerror=alert('doc')>\nsecond line`;
const TEXT_ATTACHMENT = `<img src=x onerror=alert('text')>`;
const HTML_ATTACHMENT = `<b id="intentional-html">kept</b>`;
const META_NAME = `<img src=x onerror=alert('meta-name')>`;
const META_VALUE = `<img src=x onerror=alert('meta-value')>`;
const BROWSER_NAME = `<img src=x onerror=alert('browser')>`;
const DEVICE_NAME = `<img src=x onerror=alert('device')>`;
const SCRIPT_BREAKOUT = `before</script><script>alert('script-breakout')</script>after`;
const AMPERSAND_NAME = `Tom & Jerry's`;
const LINE_SEPARATOR = `line\u2028sep\u2029end`;
const REPORT_NAME = `<img src=x onerror=alert('report-name')>`;
const PAGE_TITLE = `<img src=x onerror=alert('page-title')>`;
const PROJECT_NAME = `<img src=x onerror=alert('project')>`;
const PAGE_FOOTER = `<footer id="intentional-footer">footer</footer>`;
const CUSTOM_STYLE = `body{color:red}</style><script>alert('css')</script>`;
const PLAIN_DESCRIPTION = `<em id="intentional-desc">kept</em>`;

function cucumberPayload() {
  return [
    {
      uri: 'features/xss.feature',
      id: 'xss-feature',
      keyword: 'Feature',
      name: FEATURE_NAME,
      description: FEATURE_DESCRIPTION,
      line: 1,
      tags: [{ name: FEATURE_TAG, line: 1 }],
      metadata: [
        { name: META_NAME, value: META_VALUE },
        { name: 'browser', value: BROWSER_NAME },
        { name: 'device', value: DEVICE_NAME },
      ],
      elements: [
        {
          id: 'xss-scenario',
          keyword: 'Scenario',
          name: SCENARIO_NAME,
          description: SCENARIO_DESCRIPTION,
          line: 5,
          type: 'scenario',
          tags: [{ name: SCENARIO_TAG, line: 4 }],
          steps: [
            {
              keyword: STEP_KEYWORD,
              name: STEP_NAME,
              line: 6,
              match: { location: 'steps.js:1' },
              result: { status: 'passed', duration: 1_000_000 },
              arguments: [{ rows: [{ cells: [TABLE_HEADER, 'Value'] }, { cells: [TABLE_CELL, 'Data'] }] }],
              doc_string: { value: DOC_STRING },
              embeddings: [
                { data: Buffer.from(TEXT_ATTACHMENT).toString('base64'), mime_type: 'text/plain' },
                { data: Buffer.from(HTML_ATTACHMENT).toString('base64'), mime_type: 'text/html' },
              ],
            },
            {
              keyword: 'Then ',
              name: 'it fails',
              line: 8,
              match: { location: 'steps.js:2' },
              result: { status: 'failed', duration: 1_000_000, error_message: ERROR_MESSAGE },
            },
          ],
        },
      ],
    },
    {
      uri: 'features/breakout.feature',
      id: 'script-breakout',
      keyword: 'Feature',
      name: SCRIPT_BREAKOUT,
      description: `${AMPERSAND_NAME} ${LINE_SEPARATOR}`,
      line: 1,
      elements: [
        {
          id: 'breakout-scenario',
          keyword: 'Scenario',
          name: AMPERSAND_NAME,
          description: LINE_SEPARATOR,
          line: 3,
          type: 'scenario',
          steps: [
            {
              keyword: 'Given ',
              name: LINE_SEPARATOR,
              line: 4,
              match: { location: 'steps.js:3' },
              result: { status: 'passed', duration: 1_000_000 },
            },
          ],
        },
      ],
    },
  ];
}

const TAG_BOUNDARY = new Set([' ', '\t', '\n', '\r', '\f', '/', '>']);

/** Finds the next `</script` that is a real end tag (followed by a tag boundary), skipping prefixes like `</scriptx>`. */
function findScriptEndTag(lower: string, from: number): number {
  let index = lower.indexOf('</script', from);
  while (index !== -1 && !TAG_BOUNDARY.has(lower[index + '</script'.length] ?? '')) {
    index = lower.indexOf('</script', index + 1);
  }
  return index;
}

/**
 * Removes every complete `<script ...>...</script>` element using a small scanner instead of a regular
 * expression, so end tags such as `</script >` or `</SCRIPT\n>` are handled too. A script start tag that is never
 * closed is deliberately left in place, so the `not.toMatch(/<script\b/i)` assertions still catch it.
 */
function withoutScripts(html: string): string {
  // ASCII-only lower-casing keeps indices aligned with `html` (toLowerCase can change string length).
  const lower = html.replace(/[A-Z]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 32));
  let result = '';
  let cursor = 0;
  while (cursor < html.length) {
    const open = lower.indexOf('<script', cursor);
    if (open === -1) break;
    if (!TAG_BOUNDARY.has(lower[open + '<script'.length] ?? '>')) {
      result += html.slice(cursor, open + 1);
      cursor = open + 1;
      continue;
    }
    const openEnd = lower.indexOf('>', open);
    const close = openEnd === -1 ? -1 : findScriptEndTag(lower, openEnd);
    const closeEnd = close === -1 ? -1 : lower.indexOf('>', close);
    if (closeEnd === -1) break;
    result += html.slice(cursor, open);
    cursor = closeEnd + 1;
  }
  return result + html.slice(cursor);
}

function extractJsonAfter(html: string, marker: string): unknown {
  const start = html.indexOf(marker);
  expect(start).withContext(marker).toBeGreaterThan(-1);
  let index = start + marker.length;
  while (html[index] === ' ' || html[index] === '\n' || html[index] === '\r') index++;
  const opener = html[index];
  const closer = opener === '{' ? '}' : opener === '[' ? ']' : '';
  expect(closer).withContext(`json after ${marker}`).not.toBe('');
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let cursor = index; cursor < html.length; cursor++) {
    const char = html[cursor];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
    } else if (char === opener) {
      depth++;
    } else if (char === closer) {
      depth--;
      if (depth === 0) {
        const literal = html.slice(index, cursor + 1);
        expect(literal).not.toContain('</');
        expect(literal).toContain('\\u003c');
        return JSON.parse(literal);
      }
    }
  }
  throw new Error(`Unterminated JSON after ${marker}`);
}

describe('stored markup in generated reports', () => {
  beforeAll(async () => {
    await fs.remove(tempRoot);
    await fs.ensureDir(jsonDir);
    await fs.writeJson(path.join(jsonDir, 'xss.json'), cucumberPayload());
    await generate({
      jsonDir,
      reportPath,
      logging: 'silent',
      displayDuration: true,
      attachmentLayout: 'inline',
      emailReport: true,
      reportName: REPORT_NAME,
      pageTitle: PAGE_TITLE,
      pageFooter: PAGE_FOOTER,
      customStyle: CUSTOM_STYLE,
      customData: {
        projectName: PROJECT_NAME,
        release: `1.2.3`,
      },
    });
  });

  afterAll(async () => {
    await fs.remove(tempRoot);
  });

  it('escapes cucumber text in the feature page and keeps intentional html attachments', async () => {
    const files = await fs.readdir(path.join(reportPath, 'features'));
    const featureFile = files.find((file) => file.endsWith('-xss-feature.html'));
    expect(featureFile).toBeDefined();
    const html = await fs.readFile(path.join(reportPath, 'features', featureFile as string), 'utf8');
    const body = withoutScripts(html);

    expect(body).not.toMatch(/<img\b/i);
    expect(body).not.toMatch(/<script\b/i);
    expect(html).not.toContain('</script><script>');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;feature-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;feature-desc&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;feature-tag&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;scenario-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;scenario-tag&#39;)&gt;');
    expect(body).toContain('line one<br />&lt;img src=x onerror=alert(&#39;scenario-desc&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;keyword&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;step-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;table-header&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;table-cell&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;error&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;meta-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;meta-value&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;browser&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;device&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;text&#39;)&gt;');
    expect(body).not.toContain('&amp;lt;');
    expect(body).toContain(HTML_ATTACHMENT);
    expect(body).toContain('id="intentional-footer"');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;report-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;page-title&#39;)&gt;');
    expect(body).toContain('&#60;img src&#61;x onerror&#61;alert');

    const featureData = extractJsonAfter(html, 'const featureData =') as { name: string; description: string };
    expect(featureData.name).toBe(FEATURE_NAME);
    expect(featureData.description).toBe(FEATURE_DESCRIPTION);
  });

  it('serializes inline json so a script breakout survives parsing and does not close the script', async () => {
    const indexHtml = await fs.readFile(path.join(reportPath, 'index.html'), 'utf8');
    const body = withoutScripts(indexHtml);

    expect(indexHtml).not.toContain('</script><script>');
    expect(body).not.toMatch(/<img\b/i);
    expect(body).not.toMatch(/<script\b/i);
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;feature-name&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;feature-tag&#39;)&gt;');
    expect(body).toContain('&lt;img src=x onerror=alert(&#39;project&#39;)&gt;');
    expect(body).not.toContain('&amp;amp;');
    expect(body).toContain('id="intentional-footer"');
    expect(indexHtml).toContain("body{color:red}<\\/style><script>alert('css')<\\/script>");
    expect(indexHtml).not.toContain('</style><script>');

    const features = extractJsonAfter(indexHtml, 'features:') as Array<{
      name: string;
      description: string;
      elements: Array<{ name: string; description: string; steps: Array<{ name: string }> }>;
    }>;
    const breakout = features.find((feature) => feature.name.includes('script-breakout'));
    expect(breakout?.name).toBe(SCRIPT_BREAKOUT);
    expect(breakout?.description).toBe(`${AMPERSAND_NAME} ${LINE_SEPARATOR}`);
    expect(breakout?.elements[0].name).toBe(AMPERSAND_NAME);
    expect(breakout?.elements[0].description).toContain('\u2028');
    expect(breakout?.elements[0].steps[0].name).toBe(LINE_SEPARATOR);

    const breakoutFile = (await fs.readdir(path.join(reportPath, 'features'))).find((file) =>
      file.endsWith('-script-breakout.html'),
    );
    expect(breakoutFile).toBeDefined();
    const breakoutHtml = await fs.readFile(path.join(reportPath, 'features', breakoutFile as string), 'utf8');
    const breakoutBody = withoutScripts(breakoutHtml);
    expect(breakoutBody).toContain('Tom &amp; Jerry&#39;s');
    expect(breakoutBody).not.toContain('&amp;amp;');
    expect(breakoutHtml).not.toContain('</script><script>');

    const emailHtml = await fs.readFile(path.join(reportPath, 'email-report.html'), 'utf8');
    const emailBody = withoutScripts(emailHtml);
    expect(emailBody).not.toMatch(/<img\b/i);
    expect(emailBody).toContain('&lt;img src=x onerror=alert(&#39;feature-name&#39;)&gt;');
    expect(emailBody).toContain('&lt;img src=x onerror=alert(&#39;scenario-name&#39;)&gt;');
    expect(emailBody).toContain('Tom &amp; Jerry&#39;s');
    expect(emailBody).toContain('id="intentional-footer"');
    expect(emailHtml).not.toContain('</style><script>');
  });

  it('keeps description markup only when plainDescription is enabled', async () => {
    await fs.ensureDir(plainJsonDir);
    await fs.writeJson(path.join(plainJsonDir, 'plain.json'), [
      {
        uri: 'features/plain.feature',
        id: 'plain-feature',
        keyword: 'Feature',
        name: 'Plain description feature',
        description: PLAIN_DESCRIPTION,
        elements: [
          {
            id: 'plain-scenario',
            keyword: 'Scenario',
            name: 'Plain scenario',
            description: PLAIN_DESCRIPTION,
            type: 'scenario',
            steps: [
              {
                keyword: 'Given ',
                name: 'a step',
                result: { status: 'passed', duration: 1000 },
              },
            ],
          },
        ],
      },
    ]);

    await generate({
      jsonDir: plainJsonDir,
      reportPath: plainReportPath,
      logging: 'silent',
      plainDescription: true,
    });

    const files = await fs.readdir(path.join(plainReportPath, 'features'));
    const html = await fs.readFile(path.join(plainReportPath, 'features', files[0]), 'utf8');
    expect(html.split(PLAIN_DESCRIPTION).length - 1).toBeGreaterThanOrEqual(2);
    expect(html).not.toContain('&lt;em id=&#34;intentional-desc&#34;&gt;');
  });
});

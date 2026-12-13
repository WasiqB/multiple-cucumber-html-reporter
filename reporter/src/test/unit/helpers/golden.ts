import { createHash } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import fs from 'fs-extra';

/**
 * Helpers for the HTML golden-snapshot contract tests (see html-snapshot.spec.ts).
 *
 * Generated reports contain a few values that legitimately change between runs or
 * machines. The spec pins the ones it can (clock, time zone, OS/Node info) and this
 * module normalizes the rest, so a golden file only changes when the rendered HTML
 * really changes.
 */

export const UPDATE_GOLDEN = process.env.UPDATE_GOLDEN === '1' || process.env.UPDATE_GOLDEN === 'true';

export const UPDATE_COMMAND = 'pnpm test:update-golden (from the reporter folder)';

const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

// Inlined attachments (screenshots, videos, ...) are base64. They are huge and
// unreadable in a diff, so they are replaced with their length and a hash.
const BASE64_BLOB_PATTERN = /[A-Za-z0-9+/]{256,}={0,2}/g;

// Large minified <style> blocks are bundled assets (the email report inlines
// styles.min.css). They are replaced with a hash. Styles written in the
// templates and user styles (customStyle) span many lines and stay readable.
const LARGE_STYLE_BLOCK_BYTES = 4096;
const isMinifiedAsset = (css: string): boolean =>
  css.length > LARGE_STYLE_BLOCK_BYTES && css.trim().split('\n').length <= 3;
const STYLE_BLOCK_PATTERN = /(<style[^>]*>)([\s\S]*?)(<\/style>)/g;

const shortHash = (value: string): string => createHash('sha256').update(value).digest('hex').slice(0, 16);

/**
 * Maps each random UUID to a stable placeholder in order of first appearance.
 * One instance is shared by every file of a case, and index.html is processed
 * first, so a feature's id gets the same placeholder in index.html, in its own
 * page and in its file name.
 */
export class UuidMapper {
  private readonly map = new Map<string, string>();

  replace(text: string): string {
    return text.replace(UUID_PATTERN, (match) => {
      const key = match.toLowerCase();
      let placeholder = this.map.get(key);
      if (!placeholder) {
        placeholder = `uuid-${this.map.size + 1}`;
        this.map.set(key, placeholder);
      }
      return placeholder;
    });
  }
}

export interface NormalizeContext {
  uuids: UuidMapper;
  packageVersion: string;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Normalizes generated HTML so it is deterministic and diff-friendly.
 */
export function normalizeHtml(html: string, context: NormalizeContext): string {
  let text = html.replace(/\r\n?/g, '\n');

  text = text.replace(STYLE_BLOCK_PATTERN, (match, open: string, body: string, close: string) =>
    isMinifiedAsset(body)
      ? `${open}/* inlined stylesheet: ${body.length} chars, sha256 ${shortHash(body)} */${close}`
      : match,
  );
  text = text.replace(BASE64_BLOB_PATTERN, (blob) => `[base64 blob: ${blob.length} chars, sha256 ${shortHash(blob)}]`);
  text = context.uuids.replace(text);

  // The package version is read from package.json and changes on every release.
  const version = new RegExp(`(?<![\\d.])${escapeRegExp(context.packageVersion)}(?![\\d.])`, 'g');
  text = text.replace(version, '0.0.0-golden');

  // Whitespace-only lines are template indentation left behind by omitted
  // conditional blocks. Blank them, but keep trailing whitespace on lines that
  // have content, because whitespace-preserving regions render it.
  const normalizedLines = text.split('\n').map((line) => (line.trim() === '' ? '' : line));

  // Collapse runs of blank lines, except inside elements that preserve
  // whitespace (<pre>, <textarea>, and whitespace-pre* classes), where blank
  // lines are part of the rendered content.
  const out: string[] = [];
  const preservedStack: string[] = [];
  const tagPattern = /<(\/?)([a-zA-Z][\w-]*)\b([^>]*)>/g;
  for (const line of normalizedLines) {
    if (line === '' && preservedStack.length === 0 && out.length > 0 && out[out.length - 1] === '') {
      continue;
    }
    out.push(line);
    for (const match of line.matchAll(tagPattern)) {
      const [, closing, rawName, attrs] = match;
      const tag = rawName.toLowerCase();
      if (closing) {
        if (preservedStack[preservedStack.length - 1] === tag) {
          preservedStack.pop();
        }
      } else if (
        !attrs.trimEnd().endsWith('/') &&
        (tag === 'pre' || tag === 'textarea' || /(?:^|\s)whitespace-pre(?:-wrap|-line)?(?:\s|$)/.test(attrs))
      ) {
        preservedStack.push(tag);
      }
    }
  }

  return `${out.join('\n').trim()}\n`;
}

/**
 * Reads a generated report folder and returns its HTML pages, normalized, keyed
 * by their normalized relative path (forward slashes). index.html is read first
 * so feature ids get their placeholders from it.
 */
export async function readNormalizedReport(reportDir: string, packageVersion: string): Promise<Map<string, string>> {
  const context: NormalizeContext = { uuids: new UuidMapper(), packageVersion };
  const pages = new Map<string, string>();

  for (const name of ['index.html', 'email-report.html']) {
    const file = path.join(reportDir, name);
    if (await fs.pathExists(file)) {
      pages.set(name, normalizeHtml(await fs.readFile(file, 'utf-8'), context));
    }
  }

  const featureDir = path.join(reportDir, 'features');
  const featureFiles = (await fs.pathExists(featureDir)) ? await fs.readdir(featureDir) : [];
  // Name files first (in index.html order, via the shared UUID map), then sort
  // by the normalized name so the processing order never depends on readdir.
  const named = featureFiles
    .filter((name) => name.endsWith('.html'))
    .map((name) => ({ name, normalizedName: context.uuids.replace(name) }))
    .sort((a, b) => (a.normalizedName < b.normalizedName ? -1 : a.normalizedName > b.normalizedName ? 1 : 0));
  for (const { name, normalizedName } of named) {
    const html = await fs.readFile(path.join(featureDir, name), 'utf-8');
    pages.set(`features/${normalizedName}`, normalizeHtml(html, context));
  }

  return pages;
}

/** Lists golden files under a directory as forward-slash relative paths. */
export async function readGoldenDir(goldenDir: string): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  if (!(await fs.pathExists(goldenDir))) return pages;

  const walk = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const relative = path.relative(goldenDir, full).split(path.sep).join('/');
        // Normalize line endings in case git converted them on checkout.
        pages.set(relative, (await fs.readFile(full, 'utf-8')).replace(/\r\n?/g, '\n'));
      }
    }
  };
  await walk(goldenDir);
  return pages;
}

/** Replaces a case's golden folder with the given pages. Only called in update mode. */
export async function writeGoldenDir(goldenDir: string, pages: Map<string, string>): Promise<void> {
  await fs.remove(goldenDir);
  for (const [relative, content] of pages) {
    const file = path.join(goldenDir, ...relative.split('/'));
    await fs.ensureDir(path.dirname(file));
    await fs.writeFile(file, content, 'utf-8');
  }
}

const MAX_LINE_CHARS = 200;

function clip(line: string, column: number): string {
  if (line.length <= MAX_LINE_CHARS) return line;
  const start = Math.max(0, Math.min(column - MAX_LINE_CHARS / 2, line.length - MAX_LINE_CHARS));
  const prefix = start > 0 ? `…[col ${start + 1}]` : '';
  const suffix = start + MAX_LINE_CHARS < line.length ? '…' : '';
  return `${prefix}${line.slice(start, start + MAX_LINE_CHARS)}${suffix}`;
}

/**
 * Describes the first difference between two texts: the line number, a few
 * lines of context, and long lines clipped around the first differing column.
 */
export function describeDiff(expected: string, actual: string, contextLines = 3): string {
  const expectedLines = expected.split('\n');
  const actualLines = actual.split('\n');
  let index = 0;
  while (index < expectedLines.length && index < actualLines.length && expectedLines[index] === actualLines[index]) {
    index++;
  }

  const expectedLine = expectedLines[index] ?? '';
  const actualLine = actualLines[index] ?? '';
  let column = 0;
  while (column < expectedLine.length && column < actualLine.length && expectedLine[column] === actualLine[column]) {
    column++;
  }

  const out: string[] = [
    `first difference at line ${index + 1}, column ${column + 1} (golden: ${expectedLines.length} lines, generated: ${actualLines.length} lines)`,
  ];
  for (let i = Math.max(0, index - contextLines); i < index; i++) {
    out.push(`    ${i + 1}: ${clip(expectedLines[i], column)}`);
  }
  for (let i = index; i < Math.min(expectedLines.length, index + contextLines + 1); i++) {
    out.push(`  - ${i + 1}: ${clip(expectedLines[i], column)}`);
  }
  for (let i = index; i < Math.min(actualLines.length, index + contextLines + 1); i++) {
    out.push(`  + ${i + 1}: ${clip(actualLines[i], column)}`);
  }
  return out.join('\n');
}

/**
 * Compares generated pages with golden pages and returns one message per
 * problem (missing, unexpected or changed file). Empty means they match.
 */
export function compareWithGolden(golden: Map<string, string>, generated: Map<string, string>): string[] {
  const problems: string[] = [];
  for (const name of generated.keys()) {
    if (!golden.has(name)) {
      problems.push(`${name}: generated but has no golden file`);
    }
  }
  for (const [name, expected] of golden) {
    const actual = generated.get(name);
    if (actual === undefined) {
      problems.push(`${name}: golden file exists but the page was not generated`);
    } else if (actual !== expected) {
      problems.push(`${name}: content differs from the golden file\n${describeDiff(expected, actual)}`);
    }
  }
  return problems;
}

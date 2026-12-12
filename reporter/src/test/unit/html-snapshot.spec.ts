import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'fs-extra';
import { Settings } from 'luxon';
import { generate } from '@/generate-report.js';
import type { Options } from '@/types.js';
import {
  compareWithGolden,
  readGoldenDir,
  readNormalizedReport,
  UPDATE_COMMAND,
  UPDATE_GOLDEN,
  writeGoldenDir,
} from './helpers/golden.js';

/**
 * HTML golden-snapshot contract tests (R-02).
 *
 * Each case renders a report from a fixture folder and compares index.html,
 * every feature page and email-report.html with the committed golden files in
 * src/test/unit/__golden__/<case>/. Any change to the rendered HTML fails the
 * test until the goldens are regenerated with UPDATE_GOLDEN=1 and the golden
 * diff is reviewed. Normal runs never write golden files.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN_ROOT = path.join(__dirname, '__golden__');
const DATA = './src/test/unit/data';
const OUTPUT_ROOT = path.resolve(process.cwd(), './.tmp/html-snapshot');
const PACKAGE_VERSION: string = fs.readJsonSync(path.resolve(__dirname, '../../../package.json')).version;

// Pinned environment, so values the report reads from the machine are stable.
const FIXED_NOW = Date.UTC(2024, 2, 15, 10, 20, 30);
const FAKE_NODE_VERSION = 'v0.0.0-golden';

interface SnapshotCase {
  name: string;
  options: Omit<Options, 'reportPath'>;
}

const CASES: SnapshotCase[] = [
  {
    // Option set from src/test/test.ts ("browsers"), plus the email report.
    name: 'json-custom-data',
    options: {
      jsonDir: `${DATA}/json/`,
      reportName: 'You can adjust this report name',
      displayDuration: true,
      durationInMS: true,
      emailReport: true,
      customData: {
        projectName: 'Custom project',
        release: '1.2.3',
        testCycle: 'B11221.34321',
        buildNumber: 'CI-001',
        environment: 'staging',
        ciPipeline: 'GitHub Actions',
      },
    },
  },
  {
    // Option set from src/test/test.ts ("embedded array"): custom style, page title, footer, plain description.
    name: 'embedded-array-custom-styles',
    options: {
      jsonDir: `${DATA}/embedded-array-json/`,
      customStyle: path.join(__dirname, '../custom.css'),
      overrideStyle: path.join(__dirname, '../my.css'),
      pageTitle: 'A custom page title',
      pageFooter: '<div><p>Some custom footer data can be placed here</p></div>',
      plainDescription: true,
      emailReport: true,
      customData: { projectName: 'Custom embedded project', release: '4.5.6' },
    },
  },
  {
    // Option set from src/test/test.ts ("custom metadata").
    name: 'custom-metadata',
    options: {
      jsonDir: `${DATA}/custom-metadata-json/`,
      customMetadata: true,
      displayDuration: true,
      emailReport: true,
      metadata: [
        { name: 'Backend version', value: '4.0 R11' },
        { name: 'Client API version', value: '17.10' },
        { name: 'Test Configuration', value: 'Config A' },
        { name: 'platform', value: 'Ubuntu' },
        { name: 'platform version', value: '16.04' },
      ],
    },
  },
  {
    // Provided metadata object, brand logo and custom report name.
    name: 'collect-json-metadata-brand-logo',
    options: {
      jsonDir: `${DATA}/collect-json/`,
      reportName: 'Report with Custom Brand Logo',
      brandLogo: './src/templates/assets/images/logo.png',
      emailReport: true,
      metadata: {
        browser: { name: 'chrome', version: '1' },
        device: 'Local test machine',
        platform: { name: 'Ubuntu', version: '16.04' },
      },
    },
  },
  {
    name: 'custom-attachment-names',
    options: { jsonDir: `${DATA}/custom-attachment-names/`, emailReport: true },
  },
  {
    name: 'custom-attachment-names-externalized-media',
    options: { jsonDir: `${DATA}/custom-attachment-names/`, externalizeMedia: true },
  },
  {
    name: 'video-html-attachment',
    options: {
      jsonDir: `${DATA}/video-html-attachment/`,
      displayDuration: true,
      humanReadableDuration: true,
      emailReport: true,
    },
  },
  {
    // CDN assets, static file names and inline attachments together.
    name: 'video-html-attachment-cdn-static-inline',
    options: {
      jsonDir: `${DATA}/video-html-attachment/`,
      useCDN: true,
      staticFilePath: true,
      attachmentLayout: 'inline',
      displayChartPercentages: true,
    },
  },
  {
    name: 'human-readable-duration',
    options: {
      jsonDir: `${DATA}/human-readable-duration-json/`,
      displayDuration: true,
      humanReadableDuration: true,
      emailReport: true,
    },
  },
  {
    name: 'day-duration',
    options: { jsonDir: `${DATA}/day-duration-json/`, displayDuration: true, humanReadableDuration: true },
  },
  {
    name: 'duration-in-ms',
    options: { jsonDir: `${DATA}/duration-in-ms-json/`, displayDuration: true, durationInMS: true },
  },
  {
    name: 'duration-already-ns',
    options: { jsonDir: `${DATA}/duration-already-ns-json/`, displayDuration: true, durationInMS: true },
  },
  {
    name: 'parallel-time-wall-clock',
    options: {
      jsonDir: `${DATA}/json-parallel-time/`,
      displayDuration: true,
      durationAggregation: 'wallClock',
      emailReport: true,
    },
  },
  {
    name: 'partial-parallel-time-wall-clock',
    options: {
      jsonDir: `${DATA}/json-partial-parallel-time/`,
      displayDuration: true,
      durationAggregation: 'wallClock',
    },
  },
  {
    name: 'messages-json',
    options: { jsonDir: `${DATA}/messages-json/`, useCucumberMessages: true, emailReport: true },
  },
  {
    name: 'messages-ndjson',
    options: { jsonDir: `${DATA}/messages-ndjson/`, useCucumberMessages: true, displayDuration: true },
  },
];

describe('HTML golden snapshots', () => {
  const RealDate = Date;
  const realDefaultZone = Settings.defaultZone;
  const realDefaultLocale = Settings.defaultLocale;
  const realNodeVersion = Object.getOwnPropertyDescriptor(process, 'version');

  beforeAll(async () => {
    // Fixed "now" (suite.time defaults to new Date()), UTC time zone and English
    // locale for luxon, and fake OS / Node details for the auto-detected metadata.
    class FixedDate extends RealDate {
      constructor(...args: unknown[]) {
        if (args.length === 0) {
          super(FIXED_NOW);
        } else {
          // Cast only for the type checker; every argument is passed through at runtime.
          super(...(args as [number, number]));
        }
      }

      static now(): number {
        return FIXED_NOW;
      }
    }
    globalThis.Date = FixedDate as DateConstructor;
    Settings.defaultZone = 'UTC';
    Settings.defaultLocale = 'en-US';
    Object.defineProperty(process, 'version', { ...realNodeVersion, value: FAKE_NODE_VERSION });

    spyOn(os, 'userInfo').and.returnValue({
      username: 'golden-user',
      uid: 1000,
      gid: 1000,
      shell: null,
      homedir: '/home/golden-user',
    } as ReturnType<typeof os.userInfo>);
    spyOn(os, 'hostname').and.returnValue('golden-host');
    spyOn(os, 'type').and.returnValue('GoldenOS');
    spyOn(os, 'release').and.returnValue('1.0.0-golden');
    spyOn(os, 'arch').and.returnValue('golden-arch' as NodeJS.Architecture);

    await fs.remove(OUTPUT_ROOT);
  });

  afterAll(async () => {
    globalThis.Date = RealDate;
    Settings.defaultZone = realDefaultZone;
    Settings.defaultLocale = realDefaultLocale;
    if (realNodeVersion) {
      Object.defineProperty(process, 'version', realNodeVersion);
    }
    await fs.remove(OUTPUT_ROOT);
  });

  for (const snapshotCase of CASES) {
    it(`matches the golden HTML for "${snapshotCase.name}"`, async () => {
      const reportPath = path.join(OUTPUT_ROOT, snapshotCase.name);
      await fs.remove(reportPath);
      await generate({ ...structuredClone(snapshotCase.options), reportPath, logging: 'silent' });

      const generated = await readNormalizedReport(reportPath, PACKAGE_VERSION);
      expect(generated.has('index.html')).withContext('index.html was generated').toBeTrue();
      if (snapshotCase.options.emailReport) {
        expect(generated.has('email-report.html')).withContext('email-report.html was generated').toBeTrue();
      }

      const goldenDir = path.join(GOLDEN_ROOT, snapshotCase.name);
      if (UPDATE_GOLDEN) {
        await writeGoldenDir(goldenDir, generated);
        return;
      }

      const golden = await readGoldenDir(goldenDir);
      if (golden.size === 0) {
        fail(
          `No golden files for "${snapshotCase.name}" in ${path.relative(process.cwd(), goldenDir)}. ` +
            `Run ${UPDATE_COMMAND} to create them, then review and commit them.`,
        );
        return;
      }

      const problems = compareWithGolden(golden, generated);
      if (problems.length > 0) {
        const shown = problems.slice(0, 5).join('\n\n');
        const more = problems.length > 5 ? `\n\n…and ${problems.length - 5} more file(s).` : '';
        fail(
          `Generated HTML for "${snapshotCase.name}" does not match the golden files ` +
            `(${problems.length} file(s)).\n\n${shown}${more}\n\n` +
            `If this change is intended, run ${UPDATE_COMMAND} and review the golden diff in your PR.`,
        );
      }
    }, 120_000);
  }
});

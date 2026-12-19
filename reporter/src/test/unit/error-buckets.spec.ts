import path from 'node:path';
import fs from 'fs-extra';
import {
  classifyErrorMessage,
  compileErrorBuckets,
  computeErrorBuckets,
  extractScenarioErrorMessage,
  getErrorBucketEntries,
  isScenarioFailed,
} from '@/error-buckets.js';
import { generate } from '@/generate-report.js';
import type { ErrorBucketRule } from '@/types.js';

const sampleRules: ErrorBucketRule[] = [
  { name: 'Environmental Error', pattern: 'ECONNREFUSED|ETIMEDOUT|503 Service Unavailable' },
  { name: 'Code Exception', pattern: /TypeError|ReferenceError|NullPointerException/g },
  { name: 'Configuration Exception', pattern: 'Missing env|Invalid config', flags: 'i' },
];

describe('error-buckets', () => {
  describe('compileErrorBuckets', () => {
    it('compiles string and RegExp patterns and strips global/sticky flags', () => {
      const compiled = compileErrorBuckets([
        { name: 'Timeout', pattern: 'ETIMEDOUT', flags: 'giy' },
        { name: 'Type', pattern: /TypeError/gy },
      ]);

      expect(compiled.length).toBe(2);
      expect(compiled[0].regex.flags).toBe('i');
      expect(compiled[1].regex.flags).toBe('');
      // Stateless repeated tests
      expect(compiled[1].regex.test('TypeError: x')).toBe(true);
      expect(compiled[1].regex.test('TypeError: y')).toBe(true);
    });

    it('throws descriptive errors for invalid rules', () => {
      expect(() => compileErrorBuckets([{ name: '  ', pattern: 'foo' }])).toThrowError(/non-empty string/);
      expect(() => compileErrorBuckets([{ name: 'Empty', pattern: '' }])).toThrowError(/non-empty string or RegExp/);
      expect(() => compileErrorBuckets([{ name: 'Bad', pattern: '[unclosed' }])).toThrowError(/Invalid regex/);
    });
  });

  describe('classifyErrorMessage', () => {
    it('matches rules in order and falls back to Other', () => {
      const compiled = compileErrorBuckets(sampleRules);
      expect(classifyErrorMessage('connect ECONNREFUSED 127.0.0.1:8080', compiled)).toBe('Environmental Error');
      expect(classifyErrorMessage('TypeError: Cannot read properties of undefined', compiled)).toBe('Code Exception');
      expect(classifyErrorMessage('Invalid config value for API_KEY', compiled)).toBe('Configuration Exception');
      expect(classifyErrorMessage('AssertionError: expected 1 to equal 2', compiled)).toBe('Other');
      expect(classifyErrorMessage('AssertionError: expected 1 to equal 2', compiled, 'Otro')).toBe('Otro');
    });
  });

  describe('extractScenarioErrorMessage & isScenarioFailed', () => {
    it('continues searching when an earlier failed step has an empty or whitespace error message', () => {
      const scenario = {
        name: 'Empty step error then hook error',
        steps: [
          { result: { status: 'failed', error_message: '' } },
          { result: { status: 'failed', error_message: '   ' } },
        ],
        after: [{ result: { status: 'failed', error_message: 'connect ETIMEDOUT 10.0.0.1' } }],
      };

      expect(isScenarioFailed(scenario)).toBe(true);
      expect(extractScenarioErrorMessage(scenario)).toBe('connect ETIMEDOUT 10.0.0.1');
    });

    it('preserves first non-empty step error precedence over hook errors', () => {
      const scenario = {
        name: 'Step error first',
        steps: [
          { result: { status: 'failed', error_message: '' } },
          { result: { status: 'failed', error_message: 'TypeError: boom' } },
        ],
        after: [{ result: { status: 'failed', error_message: 'ETIMEDOUT' } }],
      };

      expect(extractScenarioErrorMessage(scenario)).toBe('TypeError: boom');
    });

    it('excludes background elements from failure eligibility', () => {
      const background = {
        type: 'background',
        name: 'Background setup',
        steps: [{ result: { status: 'failed', error_message: 'ETIMEDOUT' } }],
      };

      expect(isScenarioFailed(background)).toBe(false);
    });
  });

  describe('computeErrorBuckets', () => {
    it('buckets failed and ambiguous scenarios across steps and hooks', () => {
      const features = [
        {
          name: 'Feature 1',
          elements: [
            {
              name: 'Env failure',
              steps: [{ result: { status: 'failed', error_message: '503 Service Unavailable' } }],
            },
            {
              name: 'Code failure',
              steps: [{ result: { status: 'ambiguous', error_message: 'ReferenceError: x is not defined' } }],
            },
            {
              name: 'Hook failure',
              steps: [{ result: { status: 'passed' } }],
              before: [{ result: { status: 'failed', error_message: 'Missing env var DB_URL' } }],
            },
            {
              name: 'Passed scenario',
              steps: [{ result: { status: 'passed' } }],
            },
            {
              name: 'Skipped scenario',
              steps: [{ result: { status: 'skipped' } }],
            },
            {
              name: 'Unmatched failure',
              steps: [{ result: { status: 'failed', error_message: 'Something unexpected happened' } }],
            },
          ],
        },
      ];

      const result = computeErrorBuckets(features, sampleRules);
      expect(result.total).toBe(4);
      expect({ ...result.counts }).toEqual({
        'Environmental Error': 1,
        'Code Exception': 1,
        'Configuration Exception': 1,
        Other: 1,
      });
    });

    it('skips background failures so bucket totals align with scenario totals', () => {
      const features = [
        {
          name: 'With Background',
          elements: [
            {
              type: 'background',
              name: 'Shared setup',
              steps: [{ result: { status: 'failed', error_message: 'ECONNREFUSED' } }],
            },
            {
              type: 'scenario',
              name: 'Actual scenario',
              steps: [{ result: { status: 'failed', error_message: 'TypeError: bad value' } }],
            },
          ],
        },
      ];

      const result = computeErrorBuckets(features, sampleRules);
      expect(result.total).toBe(1);
      expect({ ...result.counts }).toEqual({ 'Code Exception': 1 });
    });

    it('counts failed scenarios with missing or empty error messages under fallback bucket', () => {
      const features = [
        {
          name: 'No message failures',
          elements: [
            {
              name: 'Missing error_message',
              steps: [{ result: { status: 'failed' } }],
            },
            {
              name: 'Empty error_message',
              steps: [{ result: { status: 'failed', error_message: '' } }],
            },
            {
              name: 'Whitespace error_message',
              steps: [{ result: { status: 'ambiguous', error_message: '   ' } }],
            },
            {
              name: 'Passed scenario',
              steps: [{ result: { status: 'passed' } }],
            },
          ],
        },
      ];

      const result = computeErrorBuckets(features, sampleRules);
      expect(result.total).toBe(3);
      expect({ ...result.counts }).toEqual({ Other: 3 });
    });

    it('safely handles prototype property names like __proto__ and constructor', () => {
      const protoRules: ErrorBucketRule[] = [
        { name: '__proto__', pattern: 'PROTO_ERR' },
        { name: 'constructor', pattern: 'CTOR_ERR' },
        { name: 'toString', pattern: 'TOSTR_ERR' },
      ];
      const features = [
        {
          elements: [
            { steps: [{ result: { status: 'failed', error_message: 'PROTO_ERR' } }] },
            { steps: [{ result: { status: 'failed', error_message: 'CTOR_ERR' } }] },
            { steps: [{ result: { status: 'failed', error_message: 'CTOR_ERR' } }] },
            { steps: [{ result: { status: 'failed', error_message: 'TOSTR_ERR' } }] },
          ],
        },
      ];

      const result = computeErrorBuckets(features, protoRules);
      const protoKey = '__proto__';
      const ctorKey = 'constructor';
      const toStringKey = 'toString';
      expect(Object.getPrototypeOf(result.counts)).toBeNull();
      expect(result.total).toBe(4);
      expect(result.counts[protoKey]).toBe(1);
      expect(result.counts[ctorKey]).toBe(2);
      expect(result.counts[toStringKey]).toBe(1);
      expect(Object.keys(result.counts)).toContain(protoKey);
      expect(JSON.parse(JSON.stringify(result.counts))[ctorKey]).toBe(2);
    });

    it('returns empty counts when no rules are configured', () => {
      const result = computeErrorBuckets(
        [{ elements: [{ steps: [{ result: { status: 'failed', error_message: 'boom' } }] }] }],
        [],
      );
      expect(result.total).toBe(0);
      expect(Object.keys(result.counts).length).toBe(0);
    });
  });

  describe('getErrorBucketEntries', () => {
    it('sorts buckets descending by count and formats sub-1% values as <1%', () => {
      const counts: Record<string, number> = Object.create(null);
      counts.Alpha = 1;
      counts.Beta = 200;
      counts.Gamma = 1;

      const entries = getErrorBucketEntries({ counts, total: 202 });
      expect(entries.map((e) => e.name)).toEqual(['Beta', 'Alpha', 'Gamma']);
      expect(entries[0].percentage).toBe('99.0%');
      expect(entries[1].percentage).toBe('<1%');
      expect(entries[2].percentage).toBe('<1%');
    });
  });

  describe('report integration (dashboard & email)', () => {
    const tmpRoot = path.resolve(process.cwd(), './.tmp/error-buckets-integration');
    const jsonDir = path.join(tmpRoot, 'json');

    beforeAll(() => {
      fs.removeSync(tmpRoot);
      fs.ensureDirSync(jsonDir);
      fs.writeJsonSync(path.join(jsonDir, 'failures.json'), [
        {
          id: 'error-bucketing-feature',
          name: 'Error Bucketing Feature',
          keyword: 'Feature',
          uri: 'features/error-bucketing.feature',
          elements: [
            {
              id: 's1',
              name: 'Env timeout',
              type: 'scenario',
              keyword: 'Scenario',
              steps: [
                {
                  name: 'call API',
                  keyword: 'When ',
                  result: { status: 'failed', error_message: 'connect ETIMEDOUT 10.0.0.1:443', duration: 1000000 },
                },
              ],
            },
            {
              id: 's2',
              name: 'Null deref',
              type: 'scenario',
              keyword: 'Scenario',
              steps: [
                {
                  name: 'render page',
                  keyword: 'Then ',
                  result: { status: 'failed', error_message: 'TypeError: cannot read x', duration: 1000000 },
                },
              ],
            },
            {
              id: 's3',
              name: 'Unclassified failure',
              type: 'scenario',
              keyword: 'Scenario',
              steps: [
                {
                  name: 'assert',
                  keyword: 'Then ',
                  result: { status: 'failed', error_message: 'AssertionError: expected true', duration: 1000000 },
                },
              ],
            },
          ],
        },
      ]);
    });

    afterAll(() => {
      fs.removeSync(tmpRoot);
    });

    it('keeps error bucketing disabled by default even when errorBuckets rules are provided', async () => {
      const reportPath = path.join(tmpRoot, 'report-disabled');
      await generate({
        jsonDir,
        reportPath,
        emailReport: true,
        errorBuckets: sampleRules,
      });

      const indexHtml = fs.readFileSync(path.join(reportPath, 'index.html'), 'utf-8');
      const emailHtml = fs.readFileSync(path.join(reportPath, 'email-report.html'), 'utf-8');

      expect(indexHtml).toContain('errorBuckets: null');
      expect(indexHtml).not.toContain('id="error-buckets-chart"');
      expect(emailHtml).not.toContain('Error Buckets');
    });

    it('renders Error Buckets in dashboard and email report when displayErrorBuckets is true', async () => {
      const reportPath = path.join(tmpRoot, 'report-enabled');
      await generate({
        jsonDir,
        reportPath,
        emailReport: true,
        displayErrorBuckets: true,
        errorBuckets: [
          { name: 'Env <script>Error</script>', pattern: 'ETIMEDOUT' },
          { name: 'Code Exception', pattern: /TypeError/ },
        ],
      });

      const indexHtml = fs.readFileSync(path.join(reportPath, 'index.html'), 'utf-8');
      const emailHtml = fs.readFileSync(path.join(reportPath, 'email-report.html'), 'utf-8');

      expect(indexHtml).toContain('id="error-buckets-chart"');
      // safeJson escapes < and >
      expect(indexHtml).toContain('Env \\u003cscript\\u003eError\\u003c/script\\u003e');
      expect(indexHtml).toContain('"Code Exception":1');
      expect(indexHtml).toContain('"Other":1');
      expect(indexHtml).toContain('"total":3');

      // Email report renders bucket table with escaped HTML
      expect(emailHtml).toContain('Error Buckets');
      expect(emailHtml).toContain('(3)');
      expect(emailHtml).toContain('Env &lt;script&gt;Error&lt;/script&gt;');
      expect(emailHtml).toContain('Code Exception');
      expect(emailHtml).toContain('Other');
      expect(emailHtml).toContain('33.3%');
    });

    it('localizes dashboard and email error bucket labels and fallback bucket', async () => {
      const reportPath = path.join(tmpRoot, 'report-es');
      await generate({
        jsonDir,
        reportPath,
        emailReport: true,
        language: 'es',
        displayErrorBuckets: true,
        errorBuckets: [{ name: 'Error de Red', pattern: 'ETIMEDOUT' }],
      });

      const indexHtml = fs.readFileSync(path.join(reportPath, 'index.html'), 'utf-8');
      const emailHtml = fs.readFileSync(path.join(reportPath, 'email-report.html'), 'utf-8');

      expect(indexHtml).toContain('Categorías de Errores');
      expect(indexHtml).toContain('"Otro":2');
      expect(emailHtml).toContain('Categorías de Errores');
      expect(emailHtml).toContain('Categoría');
      expect(emailHtml).toContain('Fallos');
      expect(emailHtml).toContain('Otro');
    });
  });
});

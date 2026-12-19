import { classifyErrorMessage, compileErrorBuckets, computeErrorBuckets } from '../../error-buckets.js';
import type { ErrorBucketRule } from '../../types.js';

describe('error-buckets', () => {
  const sampleRules: ErrorBucketRule[] = [
    { name: 'Environmental Error', pattern: 'ECONNREFUSED|ETIMEDOUT|503 Service Unavailable' },
    { name: 'Configuration Exception', pattern: /missing env|invalid config/i },
    { name: 'Code Exception', pattern: 'TypeError|ReferenceError|AssertionError' },
  ];

  it('compiles string and RegExp rules and strips stateful g/y flags', () => {
    const compiled = compileErrorBuckets([
      { name: 'Test', pattern: /foo/g },
      { name: 'Env', pattern: 'timeout', flags: 'ig' },
    ]);
    expect(compiled.length).toBe(2);
    expect(compiled[0].regex.flags).not.toContain('g');
    expect(compiled[1].regex.flags).toContain('i');
    expect(compiled[1].regex.flags).not.toContain('g');
  });

  it('throws a clear error on empty bucket name or invalid regex pattern', () => {
    expect(() => compileErrorBuckets([{ name: '', pattern: 'abc' }])).toThrowError(/non-empty string/);
    expect(() => compileErrorBuckets([{ name: 'Bad', pattern: '[unclosed' }])).toThrowError(/Invalid regex/);
  });

  it('classifies error messages in rule priority order and falls back to Other', () => {
    const compiled = compileErrorBuckets(sampleRules);
    expect(classifyErrorMessage('connect ECONNREFUSED 127.0.0.1:5432', compiled)).toBe('Environmental Error');
    expect(classifyErrorMessage('Missing env variable API_KEY', compiled)).toBe('Configuration Exception');
    expect(classifyErrorMessage('TypeError: Cannot read properties of undefined', compiled)).toBe('Code Exception');
    expect(classifyErrorMessage('Unknown flaky failure', compiled)).toBe('Other');
  });

  it('aggregates failed scenarios across features and ignores passed scenarios', () => {
    const features = [
      {
        name: 'Checkout',
        elements: [
          {
            name: 'Passed scenario',
            steps: [{ result: { status: 'passed' } }],
          },
          {
            name: 'DB down',
            steps: [{ result: { status: 'failed', error_message: 'Error: ETIMEDOUT connecting to DB' } }],
          },
          {
            name: 'Null ref',
            steps: [{ result: { status: 'failed', error_message: 'TypeError: x is undefined' } }],
          },
        ],
      },
      {
        name: 'Auth',
        elements: [
          {
            name: 'Bad config',
            before: [{ result: { status: 'failed', error_message: 'Invalid config: missing JWT secret' } }],
            steps: [{ result: { status: 'skipped' } }],
          },
          {
            name: 'Unmatched',
            steps: [{ result: { status: 'failed', error_message: 'Something unexpected happened' } }],
          },
        ],
      },
    ];

    const result = computeErrorBuckets(features, sampleRules);
    expect(result.total).toBe(4);
    expect(result.counts).toEqual({
      'Environmental Error': 1,
      'Code Exception': 1,
      'Configuration Exception': 1,
      Other: 1,
    });
  });

  it('returns empty counts when no rules are configured', () => {
    const result = computeErrorBuckets(
      [{ elements: [{ steps: [{ result: { status: 'failed', error_message: 'boom' } }] }] }],
      [],
    );
    expect(result.total).toBe(0);
    expect(result.counts).toEqual({});
  });
});

import type { ErrorBucketRule } from './types.js';

export interface CompiledErrorBucket {
  name: string;
  regex: RegExp;
}

export interface ErrorBucketSummary {
  /** Number of failed scenarios per bucket name */
  counts: Record<string, number>;
  /** Total failed scenarios bucketed */
  total: number;
}

/**
 * Compile user-supplied error bucket rules into RegExp instances.
 * Throws a descriptive error if a rule has an empty name or invalid pattern.
 */
export function compileErrorBuckets(rules: ErrorBucketRule[] = []): CompiledErrorBucket[] {
  return rules.map((rule, index) => {
    const name = typeof rule.name === 'string' ? rule.name.trim() : '';
    if (!name) {
      throw new Error(`Invalid errorBuckets[${index}]: 'name' must be a non-empty string.`);
    }

    if (rule.pattern instanceof RegExp) {
      // Strip global/sticky flags so repeated .test() calls remain stateless
      const cleanFlags = rule.pattern.flags.replace(/[gy]/g, '');
      return { name, regex: new RegExp(rule.pattern.source, cleanFlags) };
    }

    if (typeof rule.pattern !== 'string' || !rule.pattern.length) {
      throw new Error(`Invalid errorBuckets[${index}] ('${name}'): 'pattern' must be a non-empty string or RegExp.`);
    }

    const flags = (rule.flags ?? 'i').replace(/[gy]/g, '');
    try {
      return { name, regex: new RegExp(rule.pattern, flags) };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Invalid regex in errorBuckets[${index}] ('${name}'): ${msg}`);
    }
  });
}

/**
 * Match a single error message against compiled rules in order.
 * Returns the first matching bucket name, or `fallbackBucket` if none match.
 */
export function classifyErrorMessage(
  errorMessage: string,
  compiledRules: CompiledErrorBucket[],
  fallbackBucket = 'Other',
): string {
  for (const rule of compiledRules) {
    if (rule.regex.test(errorMessage)) {
      return rule.name;
    }
  }
  return fallbackBucket;
}

/**
 * Extract error messages from failed/ambiguous steps or hooks in a scenario.
 */
export function extractScenarioErrorMessage(scenario: any): string | undefined {
  const steps = Array.isArray(scenario?.steps) ? scenario.steps : [];
  for (const step of steps) {
    const status = step?.result?.status;
    if ((status === 'failed' || status === 'ambiguous') && typeof step?.result?.error_message === 'string') {
      return step.result.error_message;
    }
  }

  for (const hookList of [scenario?.before, scenario?.after]) {
    if (!Array.isArray(hookList)) continue;
    for (const hook of hookList) {
      if (hook?.result?.status === 'failed' && typeof hook?.result?.error_message === 'string') {
        return hook.result.error_message;
      }
    }
  }

  return undefined;
}

/**
 * Bucket failed scenarios across all features according to `rules`.
 * Returns `{ counts, total }` where `counts` maps bucket names to scenario counts.
 */
export function computeErrorBuckets(
  features: any[],
  rules: ErrorBucketRule[] = [],
  fallbackBucket = 'Other',
): ErrorBucketSummary {
  const compiled = compileErrorBuckets(rules);
  const counts: Record<string, number> = {};
  let total = 0;

  if (!compiled.length || !Array.isArray(features)) {
    return { counts, total };
  }

  for (const feature of features) {
    const elements = Array.isArray(feature?.elements) ? feature.elements : [];
    for (const scenario of elements) {
      const errMsg = extractScenarioErrorMessage(scenario);
      if (!errMsg) continue;

      const bucket = classifyErrorMessage(errMsg, compiled, fallbackBucket);
      counts[bucket] = (counts[bucket] || 0) + 1;
      total++;
    }
  }

  return { counts, total };
}

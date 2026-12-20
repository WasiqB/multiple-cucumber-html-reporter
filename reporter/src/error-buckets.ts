import type { ErrorBucketRule, ErrorBucketSummary } from './types.js';

export interface CompiledErrorBucket {
  name: string;
  regex: RegExp;
}

export interface ErrorBucketEntry {
  name: string;
  count: number;
  percentage: string;
  percentValue: number;
}

/**
 * Compile user-supplied error bucket rules into RegExp instances.
 * Throws a descriptive error if a rule has an empty name or invalid pattern.
 */
export function compileErrorBuckets(rules: ErrorBucketRule[] = []): CompiledErrorBucket[] {
  return rules.map((rule, index) => {
    const name = typeof rule?.name === 'string' ? rule.name.trim() : '';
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
 * Normalize a step/hook status the same way `_parseSteps` does (case-insensitive),
 * so inputs such as `FAILED` are treated consistently.
 */
function normalizeStatus(status: unknown): unknown {
  return typeof status === 'string' ? status.toLowerCase() : status;
}

/**
 * Determine whether a scenario is a failed or ambiguous scenario eligible for
 * error bucketing. Background elements are excluded so bucket totals align
 * with failed/ambiguous scenario counts.
 */
export function isScenarioFailed(scenario: any): boolean {
  if (!scenario || scenario.type === 'background') {
    return false;
  }

  if (
    (typeof scenario.failed === 'number' && scenario.failed > 0) ||
    (typeof scenario.ambiguous === 'number' && scenario.ambiguous > 0)
  ) {
    return true;
  }

  const steps = Array.isArray(scenario.steps) ? scenario.steps : [];
  for (const step of steps) {
    const status = normalizeStatus(step?.result?.status);
    if (status === 'failed' || status === 'ambiguous') {
      return true;
    }
  }

  for (const hookList of [scenario.before, scenario.after]) {
    if (!Array.isArray(hookList)) continue;
    for (const hook of hookList) {
      const status = normalizeStatus(hook?.result?.status);
      if (status === 'failed' || status === 'ambiguous') {
        return true;
      }
    }
  }

  return false;
}

/**
 * Extract the first non-empty error message from failed/ambiguous steps or hooks
 * in a scenario. Empty or whitespace-only messages are skipped so a subsequent
 * step or hook error message can still be classified.
 */
export function extractScenarioErrorMessage(scenario: any): string | undefined {
  const steps = Array.isArray(scenario?.steps) ? scenario.steps : [];
  for (const step of steps) {
    const status = normalizeStatus(step?.result?.status);
    if (
      (status === 'failed' || status === 'ambiguous') &&
      typeof step?.result?.error_message === 'string' &&
      step.result.error_message.trim().length > 0
    ) {
      return step.result.error_message;
    }
  }

  for (const hookList of [scenario?.before, scenario?.after]) {
    if (!Array.isArray(hookList)) continue;
    for (const hook of hookList) {
      const status = normalizeStatus(hook?.result?.status);
      if (
        (status === 'failed' || status === 'ambiguous') &&
        typeof hook?.result?.error_message === 'string' &&
        hook.result.error_message.trim().length > 0
      ) {
        return hook.result.error_message;
      }
    }
  }

  return undefined;
}

/**
 * Remove any `errorBucket` labels and `errorBuckets` summaries carried by the
 * input itself (for example from legacy Cucumber JSON), so bucket badges and
 * charts only ever show classifications computed by this reporter.
 */
export function clearErrorBucketData(features: any[]): void {
  if (!Array.isArray(features)) return;
  for (const feature of features) {
    if (!feature || typeof feature !== 'object') continue;
    delete feature.errorBuckets;
    const elements = Array.isArray(feature.elements) ? feature.elements : [];
    for (const scenario of elements) {
      if (scenario && typeof scenario === 'object') delete scenario.errorBucket;
    }
  }
}

/**
 * Bucket failed/ambiguous scenarios across all features according to `rules`.
 * Returns `{ counts, total }` where `counts` is a null-prototype dictionary
 * mapping bucket names to scenario counts.
 *
 * Each bucketed scenario also receives an `errorBucket` property holding its
 * bucket name. Pass a single-element array (`[feature]`) to compute the
 * buckets of one feature.
 */
export function computeErrorBuckets(
  features: any[],
  rules: ErrorBucketRule[] = [],
  fallbackBucket = 'Other',
): ErrorBucketSummary {
  const compiled = compileErrorBuckets(rules);
  const counts: Record<string, number> = Object.create(null);
  let total = 0;

  if (!compiled.length || !Array.isArray(features)) {
    return { counts, total };
  }

  for (const feature of features) {
    const elements = Array.isArray(feature?.elements) ? feature.elements : [];
    for (const scenario of elements) {
      if (scenario?.type === 'background') continue;
      // Drop any label supplied by the input; only computed labels are kept.
      if (scenario && typeof scenario === 'object') delete scenario.errorBucket;
      if (!isScenarioFailed(scenario)) continue;

      const errMsg = extractScenarioErrorMessage(scenario);
      const bucket = errMsg ? classifyErrorMessage(errMsg, compiled, fallbackBucket) : fallbackBucket;
      // Record the matched bucket on the scenario so feature pages can show it
      // as a badge on the scenario card.
      scenario.errorBucket = bucket;
      counts[bucket] = (counts[bucket] || 0) + 1;
      total++;
    }
  }

  return { counts, total };
}

/**
 * Convert an ErrorBucketSummary into sorted display entries for templates
 * (such as the emailable report).
 */
export function getErrorBucketEntries(summary?: ErrorBucketSummary): ErrorBucketEntry[] {
  if (!summary || summary.total <= 0) {
    return [];
  }

  return Object.entries(summary.counts)
    .filter(([, count]) => typeof count === 'number' && count > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => {
      const rawPct = (count / summary.total) * 100;
      const percentage = rawPct > 0 && rawPct < 1 ? '<1%' : `${rawPct.toFixed(1)}%`;
      return {
        name,
        count,
        percentage,
        percentValue: Number(rawPct.toFixed(1)),
      };
    });
}

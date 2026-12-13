# Playwright Cucumber Example

Sample Playwright project that writes Cucumber JSON and Cucumber Messages NDJSON, then builds the HTML report with `mchr`.

The docs site guide is [Playwright](https://www.multiple-cucumber-html-reporter.com/docs/frameworks/playwright). The files in this folder are the copy that CI runs.

## What is configured

- `cucumber.json` imports `src/steps/*.steps.ts`, runs `src/features/*.feature`, and writes both `reports/json/cucumber-report.json` and `reports/messages/cucumber-report.ndjson`.
- `src/utils/prepare-run.ts` clears `reports/` and `test-results/` before the tests. `pretest` runs it automatically.
- `.multiple-cucumber-html-reporter.yml` reads `reports/${MESSAGES:"json"}`, uses wall-clock duration, chart percentages, human-readable durations, the email report, and `language: es`. Metadata is set per feature file.

There is no `generate-report.ts`. The HTML report is produced by the `mchr` CLI.

## Scripts

```json
{
  "scripts": {
    "pretest": "tsx src/utils/prepare-run.ts",
    "test": "node --import tsx ./node_modules/@cucumber/cucumber/bin/cucumber-js",
    "report": "mchr"
  }
}
```

```shell
pnpm install
pnpm exec playwright install
pnpm test
pnpm report
MESSAGES=messages pnpm report -m
```

`MESSAGES` selects the input directory. `-m` parses that directory as Cucumber Messages.

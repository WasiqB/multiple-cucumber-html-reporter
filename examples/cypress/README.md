# Cypress Cucumber Example

Sample Cypress project that writes Cucumber JSON and Cucumber Messages NDJSON, then builds the HTML report with `mchr`.

The docs site guide is [Cypress](https://www.multiple-cucumber-html-reporter.com/docs/frameworks/cypress). The files in this folder are the copy that CI runs.

## What is configured

- `cypress.config.ts` uses `@badeball/cypress-cucumber-preprocessor` and writes `reports/results.json` after the run. Specs live in `src/features/*.feature`.
- `.cypress-cucumber-preprocessorrc.json` writes `reports/json/cucumber-report.json` and `reports/messages/cucumber-report.ndjson`. Step definitions are `src/steps/*.steps.{js,ts}`.
- `cypress-runner.ts` runs Chrome and Firefox, renames each report so the next browser does not overwrite it, and writes `reports/metadata.json`.
- `.multiple-cucumber-html-reporter.ts` sets `jsonDir` from `process.env.MESSAGES ?? 'json'`, enables the email report, human-readable durations, and `durationInMS`, and sets `language` to `ar`.

## Scripts

```json
{
  "scripts": {
    "clean": "rm -rf dist reports",
    "build": "pnpm clean && tsc",
    "test": "pnpm build && tsx cypress-runner.ts",
    "report": "mchr"
  }
}
```

Legacy JSON:

```shell
pnpm install
pnpm test
pnpm report
```

Cucumber Messages: set `MESSAGES` for the test run as well, so each browser's NDJSON file is kept separately:

```shell
MESSAGES=messages pnpm test
MESSAGES=messages pnpm report -m
```

`pnpm report` forwards extra arguments to `mchr`. `MESSAGES` selects `reports/json` or `reports/messages`. `-m` tells the reporter to parse Messages NDJSON.

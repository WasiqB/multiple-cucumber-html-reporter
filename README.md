<div align="center">
  <img src="docs/public/images/logo.png" alt="logo" width="200" height="auto" />

  <h2>
    Multiple Cucumber HTML Reporter
  </h2>

  <h3>
    Generate beautiful, interactive and customizable HTML reports for Cucumber runs.
  </h3>

  <p>
    <a href="https://discord.gg/d6rfHkSDjc" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/discord/online-members/d6rfHkSDjc.svg?variant=branded&amp;size=sm&amp;mode=dark">
        <img alt="Discord Online" src="https://www.shieldcn.dev/discord/online-members/d6rfHkSDjc.svg?variant=branded&amp;size=sm&amp;mode=light">
      </picture>
    </a>
    <a href="https://github.com/WasiqB/multiple-cucumber-html-reporter/actions" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/ci/WasiqB/multiple-cucumber-html-reporter.svg?variant=secondary&amp;size=sm&amp;mode=dark">
        <img alt="CI" src="https://www.shieldcn.dev/github/ci/WasiqB/multiple-cucumber-html-reporter.svg?variant=secondary&amp;size=sm&amp;mode=light">
      </picture>
    </a>
    <a href="https://www.npmjs.com/package/multiple-cucumber-html-reporter" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/release/WasiqB/multiple-cucumber-html-reporter.svg?size=sm&amp;mode=dark">
        <img alt="Release" src="https://www.shieldcn.dev/github/release/WasiqB/multiple-cucumber-html-reporter.svg?size=sm&amp;mode=light">
      </picture>
    </a>
    <a href="https://www.npmjs.com/package/multiple-cucumber-html-reporter" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/npm/dm/multiple-cucumber-html-reporter.svg?variant=secondary&amp;mode=dark">
        <img alt="npm downloads" src="https://shieldcn.dev/npm/dm/multiple-cucumber-html-reporter.svg?variant=secondary&amp;mode=light">
      </picture>
    </a>
    <a href="https://www.npmjs.com/package/multiple-cucumber-html-reporter" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/npm/dw/multiple-cucumber-html-reporter.svg?variant=secondary&amp;mode=dark">
        <img alt="npm downloads" src="https://shieldcn.dev/npm/dw/multiple-cucumber-html-reporter.svg?variant=secondary&amp;mode=light">
      </picture>
    </a>
    <a href="http://opensource.org/licenses/MIT">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/github/license/WasiqB/multiple-cucumber-html-reporter.svg?variant=ghost&amp;size=sm&amp;mode=dark">
        <img alt="License" src="https://www.shieldcn.dev/github/license/WasiqB/multiple-cucumber-html-reporter.svg?variant=ghost&amp;size=sm&amp;mode=light">
      </picture>
    </a>
    <a href="https://github.com/sponsors/WasiqB" target="_blank">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://www.shieldcn.dev/badge/Sponsor-GitHub-ea4aaa.svg?logo=githubsponsors&amp;variant=secondary&amp;size=sm&amp;mode=dark">
        <img alt="GitHub Sponsors" src="https://www.shieldcn.dev/badge/Sponsor-GitHub-ea4aaa.svg?logo=githubsponsors&amp;variant=secondary&amp;size=sm&amp;mode=light">
      </picture>
    </a>
    <a href="https://scorecard.dev/viewer/?uri=github.com/WasiqB/multiple-cucumber-html-reporter" target="_blank">
      <img alt="OpenSSF Scorecard" src="https://img.shields.io/ossf-scorecard/github.com/WasiqB/multiple-cucumber-html-reporter?style=for-the-badge&logo=securityscorecard&label=OSSF%20Scorecard">
    </a>
    <a href="https://www.bestpractices.dev/projects/17547">
      <img alt="OpenSSF Best Practices" src="https://img.shields.io/cii/level/17547?style=for-the-badge&logo=SecurityScorecard&label=CII%20Best%20Practices">
    </a>
  </p>
</div>

---

## 🌟 Why this reporter?

**Multiple Cucumber HTML Reporter** is a robust reporting module that transforms standard Cucumber Messages NDJSON output and JSON output into stunning, feature-rich HTML reports. Unlike generic reporters, it is designed for scale and clarity.

### ✨ Key Features

-   📊 **Interactive Dashboard**: Scored overview of all tested features and scenarios.
-   🌓 **Dark Mode Support**: Built-in support for light and dark themes for better accessibility.
-   🖥️ **CLI Tool** *(new since v4.2.0)*: Generate reports instantly with the `mchr` CLI — no scripting required.
-   🌍 **Localized Reports**: Display report labels in *English, Spanish, French, Portuguese, or Arabic*, with right-to-left layout for Arabic.
-   📨 **Cucumber Messages NDJSON Support**: Ingest standard Cucumber Messages NDJSON format line-by-line via the `useCucumberMessages` option or the CLI `--messages` (`-m`) flag.
-   🤝 **Language independent**: Generate Cucumber report using any Cucumber language binding with any frameworks like Selenium WebDriver, Playwright, WebDriverIO, etc using Java, Typescript, Javascript, and other languages.
-   📬 **Email-able Report**: Generate a separate Email-able report which you can send to the stakeholders.
-   🔄 **Multiple Runs**: Consolidate multiple runs of the same feature (e.g., across different browsers or devices).
-   📱 **Rich Metadata**: Automatically display browser, device, platform, and app version details.
-   🔍 **Advanced Filtering**: Easily search, filter, and sort through large test suites.
-   🎨 **Fully Customizable**: Add custom data blocks, brand colors, logo, footer, and additional CSS styles.
-   🗂️ **Error Bucketing**: Opt-in regex-based failure classification (`displayErrorBuckets` + `errorBuckets`) with a dashboard donut chart and email report counter tiles. See the [Error Bucketing guide](https://www.multiple-cucumber-html-reporter.com/docs/error-bucketing).
-   ⚡ **Built for Scale**: Streams report generation, so suites with heavy screenshot/video attachments don't run out of memory.

---

## 🚀 Quick Start

> [!IMPORTANT]
> **v4.2.0** introduces the `mchr` CLI tool — the recommended way to generate reports. No scripting needed!

### Option A: CLI Tool *(Recommended — v4.2.0)*

#### 1. Install globally

```shell
npm install multiple-cucumber-html-reporter --global
# or
pnpm add multiple-cucumber-html-reporter --global
```

#### 2. Create a config file

Create a `.multiple-cucumber-html-reporter.json` file in your project root:

```json
{
  "jsonDir": "./path-to-your-json-output/",
  "reportPath": "./path-where-the-report-needs-to-be/",
  "pageTitle": "My Project Report",
  "reportName": "My Project",
  "language": "fr",
  "displayDuration": true,
  "humanReadableDuration": true,
  "displayReportTime": true
}
```

> [!TIP]
> Run `mchr` for the first time without a config file to launch an interactive onboarding wizard that creates the config file for you.
> (supports JSON, YAML, JavaScript, and TypeScript formats)

#### 3. Generate the report

```shell
mchr
# OR, generate report with Emailable report
mchr --email
# OR, read Cucumber Messages NDJSON files instead of legacy JSON format
mchr --messages
# (or shorthand: mchr -m)
```

That's it! No separate script needed. See the [CLI documentation](https://www.multiple-cucumber-html-reporter.com/docs/cli) for all available config options.

Set `language` to `en` (default), `es`, `fr`, `pt`, or `ar` to choose the language for static report labels. Portuguese uses Brazilian wording. Arabic reports use a right-to-left layout. The same option is available in the programmatic API, and the CLI accepts `--language` (or `--lang`) to override the configured language.

```shell
mchr --language es
```

---

### Option B: Programmatic API

If you prefer to generate the report from a Node.js script, install locally and call `generate()` directly:

```shell
pnpm add multiple-cucumber-html-reporter --save-dev
```

```typescript
// generate-report.ts
import { generate } from 'multiple-cucumber-html-reporter';

await generate({
  jsonDir: "./path-to-your-json-output/",
  reportPath: "./path-where-the-report-needs-to-be/",
  useCucumberMessages: false, // Set to true to ingest Cucumber Messages NDJSON (*.ndjson)
  emailReport: true,
  metadata: {
    browser: {
      name: "chrome",
      version: "latest",
    },
    device: "Local test machine",
    executionPlatform: 'local',
    platform: {
      name: "osx",
      version: "Sonoma",
    },
  },
  customData: {
    projectName: 'WebDriverIO sample project',
    release: '1.2.0',
    testCycle: 'Cycle 1',
    buildNumber: 'Build 1',
    environment: 'production',
    ciPipeline: 'GitHub Actions',
  },
});
```

Check out the [examples](./examples) folder for integration with frameworks like Cypress.

---

## 📖 In-Depth Documentation

Looking for advanced configurations, framework integrations (WebdriverIO, Cypress, etc.), or FAQs? Visit our comprehensive documentation site:

### [👉 Read the Full Documentation](https://www.multiple-cucumber-html-reporter.com/docs)

---

## ☁️ Cloud Reports waitlist & feedback

Cloud Reports is in planning for hosted shareable links, run history, and team workflows. The open-source reporter stays MIT and free.

- **Waitlist:** [Join on the Cloud page](https://www.multiple-cucumber-html-reporter.com/cloud#waitlist) or open the [Tally waitlist form](https://tally.so/r/DqeRPq).
- **User survey:** [Take the 2-minute user survey](https://tally.so/r/o9O81e).

---

## 🖼️ Feature Showcase

### Localized Reports

Report labels can be displayed in English, Spanish, French, Portuguese, or Arabic. Arabic uses a right-to-left layout. See the [language option documentation](https://www.multiple-cucumber-html-reporter.com/docs/options#main-options) for configuration details.

See the [localized report screenshots](https://www.multiple-cucumber-html-reporter.com/docs#report-languages) in the documentation for examples.

### Feature List Page

![Feature List Page](./docs/public/images/feature-list-page.jpeg)

### Feature Details Page

![Feature Details Page](./docs/public/images/feature-detail-page.jpeg)

### Emailable Report

![Emailable Report](./docs/public/images/emailable-report.png)

---

## 🤝 Contributing & Community

Contributions are what make the open source community such an amazing place to learn, inspire, and create.

- **Contributing**: Read our [Contributing Guide](https://www.multiple-cucumber-html-reporter.com/docs/contributing) to get started.
- **Security**: Please report vulnerabilities via our [Security Policy](./.github/SECURITY.md).
- **Governance**: Project leadership and decision-making are described in [GOVERNANCE.md](./GOVERNANCE.md).
- **Code of Conduct**: We expect all contributors to follow our [Code of Conduct](./.github/CODE_OF_CONDUCT.md).

### 💬 Support & Talk

- **Discord**: [Join our Discord server](https://discord.gg/d6rfHkSDjc) for real-time support.
- **GitHub Issues**: [Report bugs or request features](https://github.com/WasiqB/multiple-cucumber-html-reporter/issues).
- **GitHub Discussions**: [Join our GitHub Discussions](https://github.com/WasiqB/multiple-cucumber-html-reporter/discussions).
- **Project Milestones**: [View complete Roadmap in Project Milestones](https://github.com/WasiqB/multiple-cucumber-html-reporter/milestones).
- **Follow project updates**: Follow the latest project updates on [X (formerly Twitter)](https://x.com/WasiqBhamla) and [LinkedIn](https://www.linkedin.com/in/wasiqbhamla).

## ❤️ Support the project

If you find this project useful, please consider [sponsoring the maintainer](https://github.com/sponsors/WasiqB) or supporting the project on [thanks.dev](https://thanks.dev/u/gh/wasiqb). Your support helps keep the project maintained and improved!

## 💎 Sponsors

### Silver & Bronze

<div style="display: flex; align-items: center; justify-content: center; gap: 20px;">
  <a href="https://github.com/LambdaTest-Inc" target="_blank">
    <img alt="TestMu AI" src="https://avatars.githubusercontent.com/u/171592363?v=4" width="64" height="64" style="border-radius: 50%;" />
    <br/>
    <strong>TestMu AI</strong>
  </a>
</div>

## 🙏🏻 Open Source Supporter

Following are the awesome supporters to the project who has sponsored their applications paid license:

<div style="display: flex; align-items: center; justify-content: center; gap: 20px;">
  <a href="https://vercel.com/open-source-program">
    <img alt="Vercel OSS Program" src="https://vercel.com/oss/program-badge-2026.svg" />
  </a>
</div>

## 💗 Repo Activity

![Multiple Cucumber HTML Reporter Repo activity](https://repobeats.axiom.co/api/embed/b0964ed36e8c350255ca9b3f357459af82d712a4.svg "Repo beats analytics image")

## ⚖️ License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">Built with ❤️ by <a href="https://wasiqbhamla.com/">Wasiq Bhamla</a></p>

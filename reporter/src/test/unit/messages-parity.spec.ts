import fs from 'fs-extra';
import * as multiCucumberHTMLReporter from '@/generate-report.js';
import { streamFeaturesFromMessagesFile } from '@/messages-ndjson.js';
import type { Feature, Scenario, Step } from '@/types.js';

const MESSAGES_INPUT = './src/test/unit/data/messages-parity/parity.ndjson';
const JSON_INPUT = './src/test/unit/data/json-parity/parity.json';
const MESSAGES_REPORT = './.tmp/messages-parity';
const JSON_REPORT = './.tmp/json-parity';

async function readMessagesFeatures(): Promise<Feature[]> {
  const features: Feature[] = [];
  for await (const feature of streamFeaturesFromMessagesFile(MESSAGES_INPUT, { keepEmbeddingData: true })) {
    // The generator clears `elements` after each yield on the detail pass.
    features.push(structuredClone(feature));
  }
  return features;
}

function tableCells(step: Step | undefined): string[][] {
  const rows = step?.arguments?.[0]?.rows ?? [];
  return rows.map((row: { cells: string[] }) => row.cells);
}

function scenarioCards(html: string): string[] {
  return html.split('scenario-card').slice(1);
}

describe('Cucumber Messages parity with legacy JSON', () => {
  it('copies feature, scenario, outline, example, and rule metadata from Messages', async () => {
    const [feature] = await readMessagesFeatures();
    const jsonFeature = fs.readJsonSync(JSON_INPUT)[0];

    expect(feature.name).toBe(jsonFeature.name);
    expect(feature.description).toBe(jsonFeature.description);
    expect(feature.keyword).toBe('Feature');
    expect(feature.uri).toBe(jsonFeature.uri);
    expect(feature.line).toBe(jsonFeature.line);
    expect(feature.tags).toEqual(jsonFeature.tags);

    const scenarios = feature.elements;
    const jsonScenarios = jsonFeature.elements;
    expect(scenarios.map((scenario) => scenario.name)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.name),
    );
    expect(scenarios.map((scenario) => scenario.keyword)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.keyword),
    );
    expect(scenarios.map((scenario) => scenario.description)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.description),
    );
    expect(scenarios.map((scenario) => scenario.tags)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.tags),
    );
    expect(scenarios.map((scenario) => scenario.line)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.line),
    );
  });

  it('keeps named and rule background steps on the owning scenario', async () => {
    const [feature] = await readMessagesFeatures();
    const jsonFeature = fs.readJsonSync(JSON_INPUT)[0];

    expect(feature.elements.some((element) => element.type === 'background')).toBeFalse();
    expect(feature.elements.map((element) => element.name)).toEqual(
      jsonFeature.elements.map((element: Scenario) => element.name),
    );

    const tagged = feature.elements.find((scenario) => scenario.name === 'Tagged scenario with description');
    expect(tagged?.steps.map((step) => step.name)).toEqual([
      'a background step',
      'a background table:',
      'I use a data table:',
      'I attach a doc string:',
      'I attach a note',
    ]);
    expect(tagged?.steps[0].isBackground).toBeTrue();
    expect(tagged?.steps[1].isBackground).toBeTrue();
    expect(tagged?.steps[2].isBackground).toBeUndefined();
    expect(tableCells(tagged?.steps[1])).toEqual([
      ['key', 'value'],
      ['env', 'local'],
    ]);

    const ruleScenario = feature.elements.find((scenario) => scenario.name === 'Rule scenario');
    expect(ruleScenario?.steps.map((step) => step.name)).toEqual([
      'a background step',
      'a background table:',
      'a rule background step',
      'the payment is accepted',
    ]);
    expect(ruleScenario?.steps.slice(0, 3).every((step) => step.isBackground)).toBeTrue();
    expect(ruleScenario?.steps[3].isBackground).toBeUndefined();
  });

  it('copies data tables, doc strings, match locations, hooks, and attachments', async () => {
    const [feature] = await readMessagesFeatures();
    const tagged = feature.elements.find((scenario) => scenario.name === 'Tagged scenario with description');
    const tableStep = tagged?.steps.find((step) => step.name === 'I use a data table:');
    const docStep = tagged?.steps.find((step) => step.name === 'I attach a doc string:');
    const attachStep = tagged?.steps.find((step) => step.name === 'I attach a note');

    expect(tableCells(tableStep)).toEqual([
      ['name', 'role'],
      ['Ada', 'admin'],
      ['Linus', 'user'],
    ]);
    expect(tableStep?.match?.location).toBe('features/steps.js:18');
    expect(docStep?.doc_string?.value).toBe('{ "ok": true }');
    expect(docStep?.doc_string?.content_type).toBe('json');
    expect(attachStep?.embeddings?.[0].mime_type).toBe('text/plain');
    expect(Buffer.from(attachStep?.embeddings?.[0].data ?? '', 'base64').toString()).toBe('hello-from-step');

    expect(tagged?.before?.[0].name).toBe('before hook');
    expect(tagged?.before?.[0].match?.location).toBe('features/steps.js:3');
    expect(Buffer.from(tagged?.before?.[0].embeddings?.[0].data ?? '', 'base64').toString()).toBe('before-hook-log');
    expect(tagged?.after?.[0].name).toBe('after hook');
    expect(tagged?.after?.[0].match?.location).toBe('features/steps.js:7');
  });

  it('renders Messages tags, descriptions, tables, backgrounds, and doc strings in the HTML report', async () => {
    fs.removeSync(MESSAGES_REPORT);
    await multiCucumberHTMLReporter.generate({
      jsonDir: './src/test/unit/data/messages-parity',
      reportPath: MESSAGES_REPORT,
      useCucumberMessages: true,
      saveCollectedJSON: true,
    });

    const enriched = fs.readJsonSync(`${MESSAGES_REPORT}/enriched-output.json`);
    const feature = enriched.features[0];
    expect(feature.tags.map((tag: { name: string }) => tag.name)).toEqual(['@feature-tag', '@smoke']);
    expect(feature.elements.some((element: Scenario) => element.type === 'background')).toBeFalse();
    expect(feature.elements).toHaveSize(4);

    const featureHtmlFiles = fs.readdirSync(`${MESSAGES_REPORT}/features`);
    const featureHtml = fs.readFileSync(`${MESSAGES_REPORT}/features/${featureHtmlFiles[0]}`, 'utf8');
    const indexHtml = fs.readFileSync(`${MESSAGES_REPORT}/index.html`, 'utf8');

    expect(indexHtml).toContain('@feature-tag');
    expect(indexHtml).toContain('@smoke');
    expect(featureHtml).toContain('@scenario-tag');
    expect(featureHtml).toContain('@outline-tag');
    expect(featureHtml).toContain('@example-tag');
    expect(featureHtml).toContain('@rule-scenario-tag');
    expect(featureHtml).toContain('Feature description line one.');
    expect(featureHtml).toContain('Scenario description text.');
    expect(featureHtml).toContain('a background step');
    expect(featureHtml).toContain('a rule background step');
    expect(featureHtml).not.toContain('<h4 class="font-bold text-sm md:text-base truncate"></h4>');
    expect(scenarioCards(featureHtml)).toHaveSize(4);
    expect(featureHtml).toContain('Ada');
    expect(featureHtml).toContain('admin');
    expect(featureHtml).toContain('&#123; &#34;ok&#34;&#58; true &#125;');
  });

  it('matches the legacy JSON report for tags, descriptions, and data tables', async () => {
    fs.removeSync(JSON_REPORT);
    fs.removeSync(MESSAGES_REPORT);
    await multiCucumberHTMLReporter.generate({
      jsonDir: './src/test/unit/data/json-parity',
      reportPath: JSON_REPORT,
      saveCollectedJSON: true,
    });
    await multiCucumberHTMLReporter.generate({
      jsonDir: './src/test/unit/data/messages-parity',
      reportPath: MESSAGES_REPORT,
      useCucumberMessages: true,
      saveCollectedJSON: true,
    });

    const jsonFeature = fs.readJsonSync(`${JSON_REPORT}/enriched-output.json`).features[0];
    const messagesFeature = fs.readJsonSync(`${MESSAGES_REPORT}/enriched-output.json`).features[0];

    expect(messagesFeature.tags).toEqual(jsonFeature.tags);
    expect(messagesFeature.description).toBe(jsonFeature.description);

    const jsonScenarios = jsonFeature.elements.filter((element: Scenario) => element.type !== 'background');
    const messagesScenarios = messagesFeature.elements.filter((element: Scenario) => element.type !== 'background');
    expect(messagesScenarios.map((scenario: Scenario) => scenario.tags)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.tags),
    );
    expect(messagesScenarios.map((scenario: Scenario) => scenario.description)).toEqual(
      jsonScenarios.map((scenario: Scenario) => scenario.description),
    );

    const jsonTable = jsonScenarios[0].steps.find((step: Step) => step.name === 'I use a data table:');
    const messagesTable = messagesScenarios[0].steps.find((step: Step) => step.name === 'I use a data table:');
    expect(tableCells(messagesTable)).toEqual(tableCells(jsonTable));
  });
});

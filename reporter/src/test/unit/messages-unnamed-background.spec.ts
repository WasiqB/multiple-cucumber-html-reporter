import fs from 'fs-extra';
import * as multiCucumberHTMLReporter from '@/generate-report.js';
import { streamFeaturesFromMessagesFile } from '@/messages-ndjson.js';
import type { Feature, Scenario, Step } from '@/types.js';

const MESSAGES_INPUT = './src/test/unit/data/messages-unnamed-background/sauce.ndjson';
const MESSAGES_REPORT = './.tmp/messages-unnamed-background';
const JSON_REPORT = './.tmp/json-unnamed-background';

async function readMessagesFeatures(): Promise<Feature[]> {
  const features: Feature[] = [];
  for await (const feature of streamFeaturesFromMessagesFile(MESSAGES_INPUT, { keepEmbeddingData: true })) {
    features.push(structuredClone(feature));
  }
  return features;
}

function scenarioCards(html: string): string[] {
  return html.split('scenario-card"').slice(1);
}

function cardFor(html: string, scenarioName: string): string {
  const card = scenarioCards(html).find((chunk) => chunk.includes(`>${scenarioName}<`));
  if (!card) throw new Error(`Missing scenario card for '${scenarioName}'`);
  return card;
}

describe('Cucumber Messages unnamed Background and undefined steps', () => {
  it('keeps unnamed background steps and an undefined And step on the owning scenario', async () => {
    const [feature] = await readMessagesFeatures();

    expect(feature.name).toBe('Sauce Demo Web Application Testing');
    expect(feature.elements.map((element) => element.type)).toEqual(['scenario', 'scenario', 'scenario']);
    expect(feature.elements.map((element) => element.name)).toEqual([
      'Data-driven login test with different user types',
      'Verify undefined status',
      'Verify pending status',
    ]);

    for (const scenario of feature.elements) {
      expect(scenario.steps[0].name).toBe('I am on the Sauce Demo login page');
      expect(scenario.steps[0].isBackground).toBeTrue();
    }

    const undefinedScenario = feature.elements.find((scenario) => scenario.name === 'Verify undefined status');
    expect(undefinedScenario?.steps.map((step) => [step.keyword.trim(), step.name, step.result.status])).toEqual([
      ['Given', 'I am on the Sauce Demo login page', 'passed'],
      ['And', 'Here is a missing step', 'undefined'],
    ]);
    expect(undefinedScenario?.steps[1].isBackground).toBeUndefined();
  });

  it('renders the same Feature Detail cards and status counts as legacy JSON', async () => {
    fs.removeSync(MESSAGES_REPORT);
    fs.removeSync(JSON_REPORT);
    await multiCucumberHTMLReporter.generate({
      jsonDir: './src/test/unit/data/messages-unnamed-background',
      reportPath: MESSAGES_REPORT,
      useCucumberMessages: true,
      saveCollectedJSON: true,
    });
    await multiCucumberHTMLReporter.generate({
      jsonDir: './src/test/unit/data/json-unnamed-background',
      reportPath: JSON_REPORT,
      saveCollectedJSON: true,
    });

    const messagesFeature = fs.readJsonSync(`${MESSAGES_REPORT}/enriched-output.json`).features[0];
    const jsonFeature = fs.readJsonSync(`${JSON_REPORT}/enriched-output.json`).features[0];

    expect(messagesFeature.elements.some((element: Scenario) => element.type === 'background')).toBeFalse();
    expect(messagesFeature.elements.map((element: Scenario) => element.name)).toEqual(
      jsonFeature.elements.map((element: Scenario) => element.name),
    );
    expect(messagesFeature.scenarios.total).toBe(jsonFeature.scenarios.total);
    expect(messagesFeature.scenarios.passed).toBe(jsonFeature.scenarios.passed);
    expect(messagesFeature.scenarios.notDefined).toBe(jsonFeature.scenarios.notDefined);
    expect(messagesFeature.scenarios.pending).toBe(jsonFeature.scenarios.pending);
    expect(messagesFeature.notDefined).toBe(1);
    expect(messagesFeature.scenarios.notDefined).toBe(1);
    expect(messagesFeature.scenarios.passed).toBe(1);
    expect(messagesFeature.scenarios.pending).toBe(1);

    const undefinedScenario = messagesFeature.elements.find(
      (element: Scenario) => element.name === 'Verify undefined status',
    );
    expect(undefinedScenario.notDefined).toBe(1);
    expect(undefinedScenario.passed).toBe(1);
    expect(
      undefinedScenario.steps.some(
        (step: Step) => step.name === 'Here is a missing step' && step.result.status === 'undefined',
      ),
    ).toBeTrue();

    const messagesHtmlFiles = fs.readdirSync(`${MESSAGES_REPORT}/features`);
    const jsonHtmlFiles = fs.readdirSync(`${JSON_REPORT}/features`);
    const messagesHtml = fs.readFileSync(`${MESSAGES_REPORT}/features/${messagesHtmlFiles[0]}`, 'utf8');
    const jsonHtml = fs.readFileSync(`${JSON_REPORT}/features/${jsonHtmlFiles[0]}`, 'utf8');

    expect(messagesHtml).not.toContain('<h4 class="font-bold text-sm md:text-base truncate"></h4>');
    expect(jsonHtml).not.toContain('<h4 class="font-bold text-sm md:text-base truncate"></h4>');
    expect(scenarioCards(messagesHtml)).toHaveSize(3);
    expect(scenarioCards(jsonHtml)).toHaveSize(3);

    const undefinedCard = cardFor(messagesHtml, 'Verify undefined status');
    expect(undefinedCard).toContain('data-status="undefined"');
    expect(undefinedCard).toContain('Here is a missing step');
    expect(undefinedCard).toContain('I am on the Sauce Demo login page');
    expect(undefinedCard).toContain('fa-circle-question');

    const passedCard = cardFor(messagesHtml, 'Data-driven login test with different user types');
    expect(passedCard).toContain('data-status="passed"');
    expect(passedCard).toContain('I am on the Sauce Demo login page');

    expect(messagesHtml).toContain('Not Defined');
    expect(messagesHtml).toMatch(/text-status-undefined leading-none">\s*1\s*<\/div>[\s\S]*?Not Defined/);
    expect(jsonHtml).toMatch(/text-status-undefined leading-none">\s*1\s*<\/div>[\s\S]*?Not Defined/);
  });
});

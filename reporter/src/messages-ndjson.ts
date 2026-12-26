import fs from 'node:fs';
import { appendFile, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import type { Feature, Scenario, Step } from './types.js';

type Message = Record<string, any>;

type AstIndex = {
  steps: Map<string, Message>;
  scenarios: Map<string, Message>;
  backgroundIdByStepId: Map<string, string>;
  exampleRows: Map<string, Message>;
  tagsById: Map<string, { name: string; line: number }>;
};

/**
 * Adapts Cucumber Messages to the legacy JSON shape consumed by the renderer.
 *
 * NDJSON is deliberately read with `readline`, rather than `readFile` or a
 * whole-file `JSON.parse`: a messages file can be many gigabytes when it has
 * screenshots. Attachments are retained only for an active test case and are
 * omitted entirely during the lightweight first pass.
 */
export async function* streamFeaturesFromMessagesFile(
  filePath: string,
  { keepEmbeddingData }: { keepEmbeddingData: boolean },
): AsyncGenerator<Feature> {
  const documents = new Map<string, Message>();
  const astByUri = new Map<string, AstIndex>();
  const pickles = new Map<string, Message>();
  const hooks = new Map<string, Message>();
  const stepDefinitions = new Map<string, Message>();
  const testCases = new Map<string, Message>();
  const started = new Map<string, Message>();
  const finishedSteps = new Map<string, Message>();
  const attachments = new Map<string, Message[]>();
  const features = new Map<string, Feature>();
  const scenarioFiles = new Map<string, string>();
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'mchr-messages-'));

  const input = readline.createInterface({
    input: fs.createReadStream(filePath, { encoding: 'utf8' }),
    crlfDelay: Number.POSITIVE_INFINITY,
  });

  try {
    for await (const line of input) {
      if (!line.trim()) continue;
      let envelope: Message;
      try {
        envelope = JSON.parse(line);
      } catch {
        throw new Error(`Invalid Cucumber Messages NDJSON in '${filePath}'.`);
      }

      if (envelope.gherkinDocument) {
        const uri = envelope.gherkinDocument.uri ?? '';
        documents.set(uri, envelope.gherkinDocument);
        if (envelope.gherkinDocument.feature) astByUri.set(uri, indexAst(envelope.gherkinDocument.feature));
      }
      if (envelope.pickle) pickles.set(envelope.pickle.id, envelope.pickle);
      if (envelope.hook) hooks.set(envelope.hook.id, envelope.hook);
      if (envelope.stepDefinition) stepDefinitions.set(envelope.stepDefinition.id, envelope.stepDefinition);
      if (envelope.testCase) testCases.set(envelope.testCase.id, envelope.testCase);
      if (envelope.testCaseStarted) started.set(envelope.testCaseStarted.id, envelope.testCaseStarted);
      if (envelope.testStepFinished) finishedSteps.set(envelope.testStepFinished.testStepId, envelope.testStepFinished);
      if (envelope.attachment?.testCaseStartedId) {
        const attachment = envelope.attachment;
        // The first pass never needs payload data; retaining it would defeat
        // the bounded-memory summary pass for screenshot-heavy runs.
        if (!keepEmbeddingData) attachment.body = '';
        const list = attachments.get(attachment.testCaseStartedId) ?? [];
        list.push(attachment);
        attachments.set(attachment.testCaseStartedId, list);
      }
      if (envelope.testCaseFinished) {
        const testCaseStartedId = envelope.testCaseFinished.testCaseStartedId;
        const testCaseStarted = started.get(testCaseStartedId);
        if (!testCaseStarted) {
          throw new Error(
            `Missing testCaseStarted record '${testCaseStartedId}' in Cucumber Messages NDJSON '${filePath}'.`,
          );
        }
        const testCase = testCases.get(testCaseStarted.testCaseId);
        if (!testCase) {
          throw new Error(
            `Missing testCase record '${testCaseStarted.testCaseId}' in Cucumber Messages NDJSON '${filePath}'.`,
          );
        }
        const pickle = pickles.get(testCase.pickleId);
        if (!pickle) {
          throw new Error(`Missing pickle record '${testCase.pickleId}' in Cucumber Messages NDJSON '${filePath}'.`);
        }

        const document = documents.get(pickle.uri ?? '');
        const featureDocument = document?.feature;
        if (!featureDocument) {
          throw new Error(
            `Missing gherkinDocument record for URI '${pickle.uri ?? ''}' in Cucumber Messages NDJSON '${filePath}'.`,
          );
        }
        const key = pickle.uri ?? featureDocument.name;
        let feature = features.get(key);
        if (!feature) {
          feature = {
            id: featureDocument.name || key,
            name: featureDocument.name || key,
            description: featureDocument.description ?? '',
            line: featureDocument.location?.line ?? 0,
            keyword: featureDocument.keyword ?? 'Feature',
            uri: pickle.uri ?? '',
            tags: toTags(featureDocument.tags, astByUri.get(pickle.uri ?? '')),
            elements: [],
            executionPlatform: 'local',
            metadata: {},
          } as unknown as Feature;
          features.set(key, feature);
        }
        let scenarioFile = scenarioFiles.get(key);
        if (!scenarioFile) {
          scenarioFile = path.join(tempDir, `${scenarioFiles.size}.ndjson`);
          scenarioFiles.set(key, scenarioFile);
        }
        const ast = astByUri.get(pickle.uri ?? '') ?? indexAst(featureDocument);
        // Spill completed scenarios to disk. This makes the second (detail-page)
        // pass bounded by one scenario's attachments, not the whole run.
        for (const element of toElements(
          testCase,
          pickle,
          ast,
          testCaseStarted,
          envelope.testCaseFinished,
          finishedSteps,
          attachments,
          hooks,
          stepDefinitions,
        )) {
          await appendFile(scenarioFile, `${JSON.stringify(element)}\n`);
        }
        started.delete(testCaseStarted.id);
        attachments.delete(testCaseStarted.id);
      }
    }

    for (const [key, feature] of features) {
      const scenarioFile = scenarioFiles.get(key);
      if (scenarioFile) {
        const scenarios = readline.createInterface({
          input: fs.createReadStream(scenarioFile, { encoding: 'utf8' }),
          crlfDelay: Number.POSITIVE_INFINITY,
        });
        for await (const line of scenarios) {
          if (line) feature.elements.push(JSON.parse(line));
        }
      }
      yield feature;
      // The detail-page pass has finished rendering/writing this feature by
      // the time the generator resumes. Release its attachment payload before
      // loading the next feature; the summary pass must retain its features.
      if (keepEmbeddingData) feature.elements = [];
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

function toElements(
  testCase: Message,
  pickle: Message,
  ast: AstIndex,
  testCaseStarted: Message,
  testCaseFinished: Message,
  finishedSteps: Map<string, Message>,
  attachmentsByStarted: Map<string, Message[]>,
  hooks: Map<string, Message>,
  stepDefinitions: Map<string, Message>,
): Scenario[] {
  const pickleSteps = new Map<string, Message>((pickle.steps ?? []).map((step: Message) => [step.id, step]));
  const attachments = attachmentsByStarted.get(testCaseStarted.id) ?? [];
  const astScenario = findAstScenario(pickle, ast);
  const scenario: Scenario = {
    id: pickle.id,
    name: pickle.name,
    description: astScenario?.description ?? '',
    line: scenarioLine(pickle, ast, astScenario),
    keyword: astScenario?.keyword ?? 'Scenario',
    type: 'scenario',
    tags: toTags(pickle.tags, ast),
    steps: [],
    before: [],
    after: [],
    passed: 0,
    failed: 0,
    notDefined: 0,
    skipped: 0,
    pending: 0,
    ambiguous: 0,
    duration: 0,
    time: '',
    start_timestamp: timestampToIso(testCaseStarted.timestamp),
    end_timestamp: timestampToIso(testCaseFinished?.timestamp),
  };

  for (const testStep of testCase.testSteps ?? []) {
    const finished = finishedSteps.get(testStep.id);
    if (!finished) continue;
    finishedSteps.delete(testStep.id);
    const result = toResult(finished.testStepResult);
    const embeddings = attachments
      .filter((attachment) => attachment.testStepId === testStep.id)
      .map((attachment) => ({
        data:
          attachment.contentEncoding === 'IDENTITY'
            ? Buffer.from(attachment.body ?? '').toString('base64')
            : (attachment.body ?? ''),
        mime_type: attachment.mediaType,
        name: attachment.fileName,
      }));
    if (testStep.pickleStepId) {
      const pickleStep: Message | undefined = pickleSteps.get(testStep.pickleStepId);
      const astStep = pickleStep?.astNodeIds?.map((id: string) => ast.steps.get(id)).find(Boolean) as
        | Message
        | undefined;
      const step = toStep(pickleStep, astStep, pickle, testStep, result, embeddings, stepDefinitions);
      // Cucumber.js JSON keeps Background steps on the scenario. Pickle type
      // "Context" is not enough: an `And`/`But` step inherits Context from a
      // preceding Given, including a Background Given, and must stay on the
      // scenario so an undefined step is counted with that scenario.
      if (isBackgroundStep(pickleStep, astStep, ast)) step.isBackground = true;
      scenario.steps.push(step);
    } else {
      const hookRecord = hooks.get(testStep.hookId);
      const hook: Step = {
        keyword: 'Hook',
        name: hookRecord?.name ?? '',
        line: hookRecord?.sourceReference?.location?.line ?? 0,
        result,
        embeddings,
      };
      const hookLocation = sourceLocation(hookRecord?.sourceReference);
      if (hookLocation) hook.match = { location: hookLocation };
      const hookType = String(hookRecord?.type ?? '');
      (hookType.includes('AFTER') ? scenario.after! : scenario.before!).push(hook);
    }
  }
  return [scenario];
}

function toStep(
  pickleStep: Message | undefined,
  astStep: Message | undefined,
  pickle: Message,
  testStep: Message,
  result: Step['result'],
  embeddings: Step['embeddings'],
  stepDefinitions: Map<string, Message>,
): Step {
  const step: Step = {
    keyword: astStep?.keyword ?? '',
    name: pickleStep?.text ?? '',
    line: astStep?.location?.line ?? pickle.location?.line ?? 0,
    result,
    embeddings,
    arguments: [],
  };
  const dataTable = pickleStep?.argument?.dataTable ?? astStep?.dataTable;
  if (dataTable?.rows) {
    step.arguments = [
      {
        rows: dataTable.rows.map((row: Message) => ({
          cells: (row.cells ?? []).map((cell: Message | string) =>
            typeof cell === 'string' ? cell : (cell.value ?? ''),
          ),
        })),
      },
    ];
  }
  const docString = pickleStep?.argument?.docString ?? astStep?.docString;
  if (docString) {
    const value = docString.content ?? '';
    const line = astStep?.docString?.location?.line ?? astStep?.location?.line ?? step.line;
    step.doc_string = {
      value,
      content_type: docString.mediaType ?? astStep?.docString?.mediaType ?? '',
      line,
    };
    step.arguments = [{ content: value, line }];
  }
  const matchLocation = matchLocationForStep(testStep, stepDefinitions);
  if (matchLocation) step.match = { location: matchLocation };
  return step;
}

function isBackgroundStep(pickleStep: Message | undefined, astStep: Message | undefined, ast: AstIndex): boolean {
  if (astStep?.id && ast.backgroundIdByStepId.has(astStep.id)) return true;
  return Boolean(pickleStep?.astNodeIds?.some((id: string) => ast.backgroundIdByStepId.has(id)));
}

function findAstScenario(pickle: Message, ast: AstIndex): Message | undefined {
  for (const id of pickle.astNodeIds ?? []) {
    const scenario = ast.scenarios.get(id);
    if (scenario) return scenario;
  }
  return undefined;
}

function scenarioLine(pickle: Message, ast: AstIndex, astScenario: Message | undefined): number {
  if (pickle.location?.line) return pickle.location.line;
  for (const id of pickle.astNodeIds ?? []) {
    const row = ast.exampleRows.get(id);
    if (row?.location?.line) return row.location.line;
  }
  return astScenario?.location?.line ?? 0;
}

function toTags(tags: Message[] | undefined, ast: AstIndex | undefined): Array<{ name: string; line: number }> {
  return (tags ?? []).map((tag) => {
    const astTag = tag.id || tag.astNodeId ? ast?.tagsById.get(tag.id ?? tag.astNodeId) : undefined;
    return {
      name: tag.name,
      line: tag.location?.line ?? astTag?.line ?? 0,
    };
  });
}

function matchLocationForStep(testStep: Message, stepDefinitions: Map<string, Message>): string | undefined {
  const definitionId = testStep.stepDefinitionIds?.[0] ?? testStep.stepDefinitionId;
  if (!definitionId) return undefined;
  return sourceLocation(stepDefinitions.get(definitionId)?.sourceReference);
}

function sourceLocation(reference: Message | undefined): string | undefined {
  if (!reference) return undefined;
  const uri = String(reference.uri ?? '').replace(/^file:\/\//, '');
  const line = reference.location?.line;
  if (uri && line) return `${uri}:${line}`;
  if (uri) return uri;
  const javaMethod = reference.javaMethod;
  if (javaMethod?.className && javaMethod?.methodName) return `${javaMethod.className}.${javaMethod.methodName}`;
  const javaStack = reference.javaStackTraceElement;
  if (javaStack?.className && javaStack?.methodName) {
    return javaStack.fileName
      ? `${javaStack.className}.${javaStack.methodName}(${javaStack.fileName}${javaStack.lineNumber ? `:${javaStack.lineNumber}` : ''})`
      : `${javaStack.className}.${javaStack.methodName}`;
  }
  return undefined;
}

function indexAst(feature: Message): AstIndex {
  const ast: AstIndex = {
    steps: new Map(),
    scenarios: new Map(),
    backgroundIdByStepId: new Map(),
    exampleRows: new Map(),
    tagsById: new Map(),
  };

  const rememberTags = (tags: Message[] | undefined) => {
    for (const tag of tags ?? []) {
      if (tag.id) ast.tagsById.set(tag.id, { name: tag.name, line: tag.location?.line ?? 0 });
    }
  };

  const visit = (children: Message[]) => {
    for (const child of children ?? []) {
      if (child.background) {
        for (const step of child.background.steps ?? []) {
          ast.steps.set(step.id, step);
          ast.backgroundIdByStepId.set(step.id, child.background.id);
        }
      }
      if (child.scenario) {
        rememberTags(child.scenario.tags);
        ast.scenarios.set(child.scenario.id, child.scenario);
        for (const step of child.scenario.steps ?? []) ast.steps.set(step.id, step);
        for (const example of child.scenario.examples ?? []) {
          rememberTags(example.tags);
          for (const row of example.tableBody ?? []) ast.exampleRows.set(row.id, row);
        }
      }
      if (child.rule) {
        rememberTags(child.rule.tags);
        visit(child.rule.children);
      }
    }
  };

  rememberTags(feature.tags);
  visit(feature.children);
  return ast;
}

function toResult(result: Message = {}): Step['result'] {
  const statusByMessageStatus: Record<string, string> = {
    PASSED: 'passed',
    SKIPPED: 'skipped',
    PENDING: 'pending',
    UNDEFINED: 'undefined',
    AMBIGUOUS: 'ambiguous',
    FAILED: 'failed',
    UNKNOWN: 'failed',
  };
  const duration = result.duration
    ? Number(result.duration.seconds ?? 0) * 1_000_000_000 + Number(result.duration.nanos ?? 0)
    : 0;
  return {
    status: statusByMessageStatus[result.status] ?? String(result.status ?? 'UNKNOWN').toLowerCase(),
    duration,
    error_message: result.message ?? result.exception?.message ?? result.exception?.stackTrace,
  };
}

function timestampToIso(timestamp: Message | undefined): string | undefined {
  if (!timestamp) return undefined;
  return new Date(Number(timestamp.seconds ?? 0) * 1000 + Number(timestamp.nanos ?? 0) / 1_000_000).toISOString();
}

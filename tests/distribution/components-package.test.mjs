import assert from "node:assert/strict";
import { access, lstat, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";
import { checkConsumerDeclarations, checkConsumerTypes } from "../shared/consumer-types.mjs";

async function checkPublicDeclarations(consumer) {
  const entries = [
    ["accordion", "Accordion", '{ sectionKeys: ["one"] }'],
    ["accordion/multiple", "MultipleAccordion", '{ sectionKeys: ["one"] }'],
    ["button", "Button", ""],
    ["button/toggle", "ToggleButton", ""],
    ["checkbox", "Checkbox", '{ control: "internal" }'],
    ["dialog", "Dialog", ""],
    ["input", "Input", '{ initialValue: 1, accepts: (value: unknown): value is number => typeof value === "number" }'],
    ["input/colour", "ColourInput", '{ initialValue: "#3A6EA5" }'],
    ["input/date", "DateInput", '{ initialValue: "2028-02-29" }', "TemporalInput"],
    ["input/decimal", "DecimalInput", '{ initialValue: "2.00", scale: 2 }'],
    ["input/file", "FileInput", "{ multiple: true }"],
    ["input/local-date-time", "LocalDateTimeInput", '{ initialValue: "2026-03-08T02:15" }', "TemporalInput"],
    ["input/number", "NumberInput", "{ initialValue: 1.5 }"],
    ["input/positive-number", "PositiveNumberInput", "{ initialValue: 0.5 }", "PositiveNumberInput", "NumberInputInstance"],
    ["input/text", "TextInput", ""],
    ["input/time", "TimeInput", "", "TemporalInput"],
    ["modal", "Modal", '{ control: "internal" }'],
    ["radio-group", "RadioGroup", '{ choices: [{ key: "one" }] }'],
    ["select", "Select", '{ options: [{ value: "one" }], authority: { selectedValue: "one", requestSelection: () => true, subscribeSelectionChange: () => () => {} } }'],
    ["select/multiple", "MultipleSelect", '{ options: [{ value: "one" }] }'],
    ["sidebar", "Sidebar", '{ control: "internal" }'],
    ["tabs", "Tabs", '{ tabs: [{ key: "one", panelKey: "panel" }], initialTabKey: "one" }'],
  ];
  const scope = "@luscious-garden/protea-components";
  const sources = {};
  const memberCreations = [];

  for (const [key, name, options] of entries) {
    const directOptions = options.length > 0 ? options : "undefined";
    const component = `${name}Component${name === "Dialog" ? "<void>" : ""}`;

    sources[`direct-${name}.ts`] = `
import { Component } from "@luscious-garden/protea-core";
import { ${name}Component } from "${scope}/${key}";
export const instance = Component.create(${component}, ${directOptions});
`;
    sources[`member-${name}.ts`] = `
import { ${name} } from "${scope}/${key}";
const { create } = ${name};
export const instance = create(${options});
`;
    memberCreations.push(`export const ${name} = families.${name}.create(${options});`);
    memberCreations.push(`export const ${name}Direct = Component.create(families.${component}, ${directOptions});`);
  }

  sources["member-catalogue.ts"] = `
import { Component } from "@luscious-garden/protea-core";
import * as families from "${scope}/families";
${memberCreations.join("\n")}
`;
  sources["input-specialisation.ts"] = `
import { Component } from "@luscious-garden/protea-core";
import { InputComponent, type InputOptionsType } from "${scope}/input";
export const instance = Component.create<InputOptionsType<number>, InputComponent<number>>(InputComponent, {
  initialValue: 1,
  accepts: (value: unknown): value is number => typeof value === "number",
});
`;
  sources["number-rules.ts"] = `
import { NumberRules } from "${scope}/input/number/rules";
export const rules = NumberRules;
`;
  sources["decimal-rules.ts"] = `
import { DecimalRules } from "${scope}/input/decimal/rules";
export const decimalRules = DecimalRules;
`;
  sources["discoverable-progress.ts"] = `
import { Scope } from "@luscious-garden/protea-core";
import { DiscoverableProgress } from "${scope}/capabilities/progress/discoverable";
export const progress = DiscoverableProgress.create(Scope.create());
export const reading = progress.reading;
`;
  sources["meter.ts"] = `
import { Scope } from "@luscious-garden/protea-core";
import { Meter } from "${scope}/capabilities/meter";
export const meter = Meter.create(Scope.create(), { min: -10, max: 10, initialValue: 0 });
export const report = () => meter.report(5);
`;
  sources["dialog-specialisation.ts"] = `
import { Component } from "@luscious-garden/protea-core";
import { Dialog, DialogComponent } from "${scope}/dialog";
export type EditorResult =
  | { readonly action: "saved"; readonly value: string }
  | { readonly action: "discarded" };
export const editor = Dialog.create<EditorResult>({ canClose: () => false });
export const directEditor = Component.create(DialogComponent<EditorResult>, undefined);
`;

  await checkConsumerDeclarations(consumer, sources, (outDir) => {
    const imports = [
      `import type { ComponentInstance } from "@luscious-garden/protea-core";`,
      `import * as Families from "./${outDir}/member-catalogue.js";`,
      `import { instance as specialisedInput } from "./${outDir}/input-specialisation.js";`,
      `import { rules } from "./${outDir}/number-rules.js";`,
      `import { decimalRules } from "./${outDir}/decimal-rules.js";`,
      `import { progress, reading } from "./${outDir}/discoverable-progress.js";`,
      `import { meter, report as reportMeter } from "./${outDir}/meter.js";`,
      `import { editor, directEditor, type EditorResult } from "./${outDir}/dialog-specialisation.js";`,
      `import type * as FamilyContracts from "${scope}/families";`,
      `import type * as RootContracts from "${scope}";`,
    ];
    const checks = [
      `// @ts-expect-error The former common factory contract is retired.`,
      `export type RetiredAggregateFactoryApi = FamilyContracts.FamilyFactoryApi<() => ComponentInstance>;`,
      `// @ts-expect-error The former common factory contract is retired.`,
      `export type RetiredRootFactoryApi = RootContracts.FamilyFactoryApi<() => ComponentInstance>;`,
    ];

    for (const [key, name, , contract = name, instance = `${contract}Instance`] of entries) {
      const options = `${contract}OptionsType`;
      const typeArguments = name === "Input" ? "<RootContracts.InputtableValueType>" : "";
      const memberTypeArguments = name === "Input" ? "<number>" : "";

      imports.push(
        `import { instance as ${name}Direct } from "./${outDir}/direct-${name}.js";`,
        `import { instance as ${name}ApiInstance } from "./${outDir}/member-${name}.js";`,
        `import * as ${name}Api from "${scope}/${key}";`,
        `import type * as ${name}Family from "${scope}/families/${key.split("/")[0]}";`,
      );
      checks.push(
        `${name}Api.${name} satisfies ${name}Api.${contract}Api;`,
        `// @ts-expect-error The member API cannot be constructed.`,
        `new ${name}Api.${name}();`,
        `// @ts-expect-error Public creation is readonly.`,
        `${name}Api.${name}.create = ${name}Api.${name}.create;`,
        `// @ts-expect-error The former factory class is retired.`,
        `${name}Api.${name}Factory;`,
        `// @ts-expect-error The former member factory contract is retired.`,
        `export type Retired${name}FactoryApi = ${name}Api.${name}FactoryApi;`,
        `// @ts-expect-error The retired contract is absent from the family aggregate.`,
        `export type Retired${name}AggregateFactoryApi = FamilyContracts.${name}FactoryApi;`,
        `// @ts-expect-error The retired contract is absent from the package root.`,
        `export type Retired${name}RootFactoryApi = RootContracts.${name}FactoryApi;`,
        `${name}Direct satisfies ComponentInstance & ${name}Api.${instance}${typeArguments};`,
        `${name}Direct satisfies ${name}Api.${name}Component${typeArguments};`,
        `${name}ApiInstance satisfies ${name}Api.${instance}${memberTypeArguments};`,
        `${name}ApiInstance satisfies ${name}Api.${name}Component${memberTypeArguments};`,
        `Families.${name} satisfies FamilyContracts.${instance}${memberTypeArguments};`,
        `Families.${name}Direct satisfies FamilyContracts.${instance}${typeArguments};`,
        `${name}ApiInstance satisfies ${name}Family.${instance}${memberTypeArguments};`,
        `${name}ApiInstance satisfies RootContracts.${instance}${memberTypeArguments};`,
        `export type ${name}OptionsCheck = [`,
        `  Assert<Equal<${name}Api.${options}${memberTypeArguments}, FamilyContracts.${options}${memberTypeArguments}>>,`,
        `  Assert<Equal<${name}Api.${options}${memberTypeArguments}, ${name}Family.${options}${memberTypeArguments}>>,`,
        `  Assert<Equal<${name}Api.${options}${memberTypeArguments}, RootContracts.${options}${memberTypeArguments}>>,`,
        `];`,
      );
    }

    return `${imports.join("\n")}
type Equal<Left, Right> = [Left, Right] extends [Right, Left] ? true : false;
type Assert<Condition extends true> = Condition;
export type SharedInputDomain = [
  Assert<Equal<InputApi.InputtableValueType, FamilyContracts.InputtableValueType>>,
  Assert<Equal<InputApi.InputtableValueType, RootContracts.InputtableValueType>>,
  Assert<Equal<InputApi.InputtableValueType, InputFamily.InputtableValueType>>,
];
${checks.join("\n")}
editor satisfies DialogApi.DialogInstance<EditorResult>;
directEditor satisfies DialogApi.DialogComponent<EditorResult>;
rules.isPositive(0.5) satisfies boolean;
decimalRules.accepts("2.00", { scale: 2 }) satisfies boolean;
progress satisfies RootContracts.DiscoverableProgressible;
reading satisfies RootContracts.ProgressReadingType;
meter satisfies RootContracts.MeterReading;
reportMeter() satisfies RootContracts.MeterResultType;
export type DialogOutcomes = [
  Assert<Equal<DialogApi.DialogOutcomeType<EditorResult>, FamilyContracts.DialogOutcomeType<EditorResult>>>,
  Assert<Equal<DialogApi.DialogOutcomeType<EditorResult>, DialogFamily.DialogOutcomeType<EditorResult>>>,
  Assert<Equal<DialogApi.DialogOutcomeType<EditorResult>, RootContracts.DialogOutcomeType<EditorResult>>>,
  Assert<Equal<DialogApi.DialogOpenChangeType<EditorResult>, FamilyContracts.DialogOpenChangeType<EditorResult>>>,
  Assert<Equal<DialogApi.DialogOpenChangeType<EditorResult>, DialogFamily.DialogOpenChangeType<EditorResult>>>,
  Assert<Equal<DialogApi.DialogOpenChangeType<EditorResult>, RootContracts.DialogOpenChangeType<EditorResult>>>,
];
editor.subscribeOpenChange((change: DialogApi.DialogOpenChangeType<EditorResult>) => {
  if (!change.current && change.outcome.kind === "completed") {
    directEditor.complete(change.outcome.value);
  }
});
DialogApiInstance.complete();
DialogDirect.complete();
// @ts-expect-error The payload-free default cannot receive a string.
DialogApiInstance.complete("draft");
// @ts-expect-error The specialised editor retains its required payload.
editor.complete();
const value: number = specialisedInput.value;
const memberValue: number = InputApiInstance.value;
// @ts-expect-error Generic Core construction retains the union until explicitly specialised.
const directValue: number = InputDirect.value;
// @ts-expect-error Cleanup registration remains private to a component's scope.
ButtonDirect.addCleanup(() => {});
// @ts-expect-error Instances no longer carry a separate recipe definition.
ButtonDirect.definition;
void [value, memberValue, directValue];
`;
  });
}

test("packed Components borrows the installed Core and exposes only the implemented values", async () => {
  await withComponentsConsumer("protea-components-consumer-test", async ({ packageRoot, consumer, installed, installedCore }) => {
    const entries = (await readdir(installed)).sort();

    assert.deepEqual(entries, ["LICENSE", "README.md", "dist", "package.json"]);
    await assert.rejects(access(join(installed, "src")), { code: "ENOENT" });

    const manifest = JSON.parse(await readFile(join(installed, "package.json"), "utf8"));
    const coreManifest = JSON.parse(await readFile(join(installedCore, "package.json"), "utf8"));

    assert.equal(manifest.name, "@luscious-garden/protea-components");
    assert.equal(manifest.version, "0.0.0");
    assert.equal(manifest.type, "module");
    assert.equal(manifest.private, true);
    assert.equal(manifest.sideEffects, false);

    const multipleAccordionKey = "accordion/multiple";
    const multipleSelectKey = "select/multiple";
    const toggleButtonKey = "button/toggle";
    const colourInputKey = "input/colour";
    const colourValidator = "families/input/colour/runtime/internal/colour-input.validator";
    const decimalInputKey = "input/decimal";
    const decimalRulesKey = "input/decimal/rules";
    const decimalRulesTarget = `families/${decimalRulesKey}/index`;
    const decimalRulesRuntime = `families/${decimalRulesKey}/runtime/decimal-rules`;
    const decimalValueValidator = `families/${decimalRulesKey}/runtime/internal/decimal-value.validator`;
    const numberSigns = "families/input/shared/constants/number-signs.constant";
    const optionsValidator = "shared/runtime/options.validator";
    const fileInputKey = "input/file";
    const fileSelectionValidator = "families/input/file/runtime/internal/file-selection.validator";
    const numberInputKey = "input/number";
    const positiveNumberInputKey = "input/positive-number";
    const numberRulesKey = "input/number/rules";
    const numberRulesTarget = `families/${numberRulesKey}/index`;
    const numberRulesRuntime = `families/${numberRulesKey}/runtime/number-rules`;
    const numericSupport = [
      "families/input/shared/runtime/internal/numeric-input.base",
      "families/input/shared/runtime/internal/numeric-input.validator",
      numberRulesRuntime,
    ];
    const temporalMembers = {
      "input/date": "date-input",
      "input/local-date-time": "local-date-time-input",
      "input/time": "time-input",
    };
    const temporalKeys = Object.keys(temporalMembers);
    const temporalRuntime = "families/input/shared/runtime/internal";
    const temporalBase = `${temporalRuntime}/temporal-input.base`;
    const dateValidator = `${temporalRuntime}/date-value.validator`;
    const timeValidator = `${temporalRuntime}/time-value.validator`;
    const localDateTimeValidator = `${temporalRuntime}/local-date-time-value.validator`;
    const temporalSupport = {
      "input/date": [temporalBase, dateValidator],
      "input/local-date-time": [temporalBase, dateValidator, timeValidator, localDateTimeValidator],
      "input/time": [temporalBase, timeValidator],
    };
    const familyMembers = {
      accordion: ["accordion", multipleAccordionKey],
      button: ["button", toggleButtonKey],
      checkbox: ["checkbox"],
      dialog: ["dialog"],
      input: ["input", colourInputKey, decimalInputKey, fileInputKey, numberInputKey, positiveNumberInputKey, "input/text", ...temporalKeys],
      modal: ["modal"],
      "radio-group": ["radio-group"],
      select: ["select", multipleSelectKey],
      sidebar: ["sidebar"],
      tabs: ["tabs"],
    };
    const familyAggregateKeys = Object.keys(familyMembers);
    const constructionKeys = Object.values(familyMembers).flat();
    const constructionTargets = constructionKeys.map((key) => `families/${key}/index`);
    const variantClassNames = {
      [multipleAccordionKey]: "multiple-accordion",
      [multipleSelectKey]: "multiple-select",
      [toggleButtonKey]: "toggle-button",
      ...temporalMembers,
      [colourInputKey]: "colour-input",
      [decimalInputKey]: "decimal-input",
      [fileInputKey]: "file-input",
      [numberInputKey]: "number-input",
      [positiveNumberInputKey]: "positive-number-input",
      "input/text": "text-input",
    };
    const memberPath = (key) => key.includes("/") ? key : `${key}/primary`;
    const classTargets = Object.fromEntries(constructionKeys.map((key) => [
      key, `families/${memberPath(key)}/runtime/${variantClassNames[key] ?? key}.component`,
    ]));
    const retiredFactoryTargets = constructionKeys.flatMap((key) => [
      `families/${memberPath(key)}/runtime/${variantClassNames[key] ?? key}.factory`,
      `families/${memberPath(key)}/contracts/${variantClassNames[key] ?? key}-factory-api.contract`,
    ]);
    const surfaceKeys = [
      "accordion", multipleAccordionKey, "button", toggleButtonKey, "input/number", "input/text",
      "radio-group", "select", "tabs",
    ];
    const surfaceTargets = surfaceKeys.flatMap((key) => [
      `families/${key}/contracts/${variantClassNames[key] ?? key}-surface.contract`,
      `families/${memberPath(key)}/contracts/${variantClassNames[key] ?? key}-surface.contract`,
    ]);
    const retiredSurfaceTargets = [...surfaceTargets, ...surfaceTargets.map((target) => target.replace("/contracts/", "/contracts/internal/"))];
    const retiredModelTargets = constructionKeys.flatMap((key) => [
      `families/${key}/runtime/${variantClassNames[key] ?? key}`,
      `families/${key}/runtime/${variantClassNames[key] ?? key}.model`,
    ]);
    const selectStateModule = "families/select/primary/runtime/internal/select-state";
    const selectCatalogueModule = "families/select/shared/runtime/select-catalogue";
    const familyAggregateTargets = familyAggregateKeys.map((key) => `families/${key}/family.api`);
    const capabilityContractKeys = {
      activation: "activation",
      checking: "checking",
      inputting: "inputting",
      meter: "meter",
      opening: "opening",
      "opening/exclusive": "exclusive-opening",
      "opening/multiple": "multiple-opening",
      progress: "progress",
      "progress/discoverable": "discoverable-progress",
    };
    const capabilities = Object.keys(capabilityContractKeys);
    const capabilityTargets = capabilities.map((key) => `capabilities/${key}/index`);
    const openingRuntime = "capabilities/opening/primary/runtime/openable";
    const exclusiveOpeningRuntime = "capabilities/opening/exclusive/runtime/exclusive-openable-group";
    const multipleOpeningRuntime = "capabilities/opening/multiple/runtime/multiple-openable-group";
    const publicEntries = {
      ".": "index",
      "./capabilities": "capabilities/index",
      "./capabilities/*": "capabilities/*/index",
      "./families": "families/index",
      "./families/*": "families/*/family.api",
      "./*": "families/*/index",
    };

    assert.deepEqual(Object.keys(manifest.exports).sort(), Object.keys(publicEntries).sort());

    for (const [entry, target] of Object.entries(publicEntries)) {
      const conditions = manifest.exports[entry];

      assert.deepEqual(Object.keys(conditions), ["types", "import", "default"]);
      assert.deepEqual(conditions, {
        types: `./dist/${target}.d.ts`,
        import: `./dist/${target}.js`,
        default: `./dist/${target}.js`,
      });
    }

    const expectedRoutes = [
      ".", "./capabilities", "./families", `./${numberRulesKey}`, `./${decimalRulesKey}`,
      ...constructionKeys.map((key) => `./${key}`),
      ...familyAggregateKeys.map((key) => `./families/${key}`),
      ...capabilities.map((name) => `./capabilities/${name}`),
    ].sort();
    const installedOutputs = await readdir(join(installed, "dist"), { recursive: true, withFileTypes: true });
    const installedTargets = new Set(installedOutputs.filter((entry) => entry.isFile()).map((entry) =>
      `./${relative(installed, join(entry.parentPath, entry.name)).split(sep).join("/")}`));

    assert.equal(expectedRoutes.length, 46);
    for (const condition of ["types", "import"]) {
      const routes = [];

      for (const [entry, conditions] of Object.entries(manifest.exports)) {
        const target = conditions[condition];

        if (!entry.includes("*")) {
          assert.ok(installedTargets.has(target), `Missing ${condition} target for ${entry}`);
          routes.push(entry);
          continue;
        }

        const [prefix, suffix] = target.split("*");
        for (const file of installedTargets) {
          if (file.length > prefix.length + suffix.length && file.startsWith(prefix) && file.endsWith(suffix)) {
            const key = file.slice(prefix.length, file.length - suffix.length);

            routes.push(entry.replace("*", () => key));
          }
        }
      }

      assert.deepEqual(routes.sort(), expectedRoutes, `Public routes for ${condition}`);
    }

    const publicTargets = [
      ...Object.values(publicEntries).filter((target) => !target.includes("*")),
      ...constructionTargets,
      numberRulesTarget,
      decimalRulesTarget,
      ...familyAggregateTargets,
      ...capabilityTargets,
    ];
    const retiredEntryTargets = [
      "shared/api/component-factory.api",
      "shared/contracts/family-factory-api.contract",
      ...constructionKeys.map((key) => `families/${key}/api/index`),
      ...familyAggregateKeys.map((key) => `families/${key}/api/family.api`),
      ...capabilities.map((key) => `capabilities/${key}/api/index`),
      ...retiredFactoryTargets,
      ...familyAggregateKeys.map((key) => `families/${key}/contracts/${key}-api.contract`),
      "families/definitions",
      ...constructionKeys.map((key) => `families/${key}/api/recipe.definition`),
      ...constructionKeys.map((key) => `families/api/${key}/component.api`),
      ...constructionKeys.map((key) => `families/api/${key}/recipe.definition`),
      ...familyAggregateKeys.map((key) => `families/api/${key}/family.api`),
      "families/api/definitions/index",
      "families/definitions/index",
      "families/accordion/api/multiple-accordion.api",
      "families/api/input/create-input",
      "families/input/constants/input-kinds.constant",
      ...constructionKeys.map((key) => `families/api/${key}/index`),
      "definitions/index",
      ...constructionKeys.map((key) => `definitions/${key}/index`),
      ...constructionKeys.map((key) => `definitions/${key}/recipe.definition`),
    ];
    const retiredInputRuntimePaths = [
      "families/input/runtime/confirmed-value",
      "families/input/types/internal/confirmed-value-change.type",
      "families/input/types/internal/confirmed-value-result.type",
      "families/input/contracts/internal/input-definition.contract",
      "families/input/runtime/internal/prepare-input-definition",
    ];
    const retiredProjectionTargets = ["capabilities/opening/runtime/internal/openable-surface"];
    const retiredMemberTargets = [
      "families/accordion/contracts/internal/multiple-accordion-surface.contract",
      "families/accordion/contracts/multiple-accordion-api.contract",
      "families/accordion/contracts/multiple-accordion-instance.contract",
      "families/accordion/runtime/multiple-accordion.model",
      "families/accordion/types/multiple-accordion-change.type",
      "families/accordion/types/multiple-accordion-options.type",
      "families/accordion/types/multiple-accordion-result.type",
      "families/button/contracts/internal/button-availability.contract",
      "families/button/contracts/internal/toggle-button-surface.contract",
      "families/button/contracts/toggle-button-api.contract",
      "families/button/contracts/toggle-button-instance.contract",
      "families/button/runtime/internal/button-availability",
      "families/button/runtime/toggle-button.model",
      "families/button/types/button-disabled-change.type",
      "families/button/types/toggle-button-options.type",
      "families/button/types/toggle-button-pressed-change.type",
      "families/button/types/toggle-button-result.type",
      ...["number-input", "text-input"].flatMap((name) => [
        `families/input/contracts/internal/${name}-surface.contract`,
        `families/input/contracts/${name}-api.contract`,
        `families/input/contracts/${name}-instance.contract`,
        `families/input/runtime/${name}.model`,
        `families/input/types/${name}-options.type`,
        `families/input/types/${name}-result.type`,
        `families/input/types/${name}-value-change.type`,
      ]),
    ];
    const source = join(packageRoot, "src");

    await assert.rejects(lstat(join(source, "api")), { code: "ENOENT" });
    await assert.rejects(lstat(join(source, "families/api")), { code: "ENOENT" });
    await assert.rejects(lstat(join(source, "families/definitions")), { code: "ENOENT" });
    await assert.rejects(lstat(join(source, "capabilities/exclusive-opening")), { code: "ENOENT" });
    for (const target of [...retiredEntryTargets, ...retiredInputRuntimePaths, ...retiredProjectionTargets, ...retiredMemberTargets, ...retiredSurfaceTargets, ...retiredModelTargets]) {
      await assert.rejects(lstat(join(source, `${target}.ts`)), { code: "ENOENT" });
    }

    for (const target of publicTargets) {
      const authored = await lstat(join(source, `${target}.ts`));

      assert.equal(authored.isFile(), true, `${target}.ts`);
    }

    const privateModulePaths = [
      ...Object.entries(capabilityContractKeys).map(([key, name]) => `capabilities/${memberPath(key)}/contracts/${name}-api.contract`),
      ...constructionKeys.filter((key) => !temporalKeys.includes(key))
        .map((key) => `families/${memberPath(key)}/contracts/${variantClassNames[key] ?? key}-api.contract`),
      exclusiveOpeningRuntime,
      multipleOpeningRuntime,
      "capabilities/activation/primary/runtime/activatable",
      "capabilities/checking/primary/runtime/checkable",
      "capabilities/inputting/primary/constants/inputtable-result-statuses.constant",
      "capabilities/inputting/primary/contracts/inputtable.contract",
      "capabilities/inputting/primary/runtime/inputtable",
      "capabilities/inputting/primary/runtime/internal/confirmed-value",
      "capabilities/inputting/primary/types/inputtable-options.type",
      "capabilities/inputting/primary/types/inputtable-result-status.type",
      "capabilities/inputting/primary/types/inputtable-result.type",
      "capabilities/inputting/primary/types/inputtable-value-change.type",
      "capabilities/inputting/primary/types/inputtable-value.type",
      "capabilities/inputting/primary/types/confirmed-value-result.type",
      "capabilities/inputting/primary/types/internal/inputtable-denial.type",
      openingRuntime,
      "capabilities/progress/primary/runtime/progressible",
      "capabilities/shared/contracts/capability-factory-api.contract",
      "capabilities/shared/runtime/capability-lifetime",
      "families/button/shared/contracts/internal/button-availability.contract",
      "families/button/shared/runtime/button-availability",
      "families/button/shared/types/button-disabled-change.type",
      "families/input/primary/contracts/input-instance.contract",
      "families/input/primary/types/input-options.type",
      "families/input/shared/contracts/temporal-input-api.contract",
      "families/input/shared/contracts/temporal-input-instance.contract",
      "families/input/shared/types/temporal-input-options.type",
      ...temporalSupport["input/local-date-time"],
      ...Object.values(classTargets),
      "capabilities/shared/runtime/boolean-state",
      optionsValidator,
      "shared/contracts/component-factory-api.contract",
      colourValidator,
      decimalRulesRuntime,
      decimalValueValidator,
      fileSelectionValidator,
      ...numericSupport,
      "families/input/text/runtime/internal/text-input.validator",
      "families/select/shared/contracts/select-option.contract",
      selectCatalogueModule,
      selectStateModule,
      "shared/constants/capability-rejection-reasons.constant",
      "shared/constants/operation-result-statuses.constant",
      "shared/types/capability-rejection-reason.type",
      "shared/types/capability-unsubscribe.type",
    ];
    const retiredCapabilityTargets = [
      "capabilities/exclusive-opening/api/index",
      "capabilities/exclusive-opening/runtime/exclusive-openable-group",
      ...Object.values(capabilityContractKeys).map((name) => `capabilities/api/${name}.api`),
      "capabilities/activatable/api/activation.api",
      "capabilities/checkable/api/checking.api",
      "capabilities/opening/exclusive-openable-group/api/exclusive-opening.api",
      "capabilities/opening/openable/api/opening.api",
      "capabilities/progressible/api/progress.api",
    ];
    const retiredModules = [
      ...retiredCapabilityTargets,
      ...familyAggregateKeys.map((name) => `families/${name}/api/${name}.api`),
      "families/accordion/contracts/accordion-family-api.contract",
      "families/accordion/exclusive/api/index",
      "shared/runtime/confirmed-value",
      "shared/types/internal/confirmed-value-change.type",
      "shared/types/internal/confirmed-value-result.type",
      ...retiredInputRuntimePaths,
      ...retiredProjectionTargets,
      ...retiredEntryTargets,
      ...retiredMemberTargets,
      ...retiredSurfaceTargets,
      ...retiredModelTargets,
      ...["checkbox", "modal", "sidebar"].map((name) => `families/${name}/contracts/internal/${name}-surface.contract`),
    ];

    for (const root of [packageRoot, installed]) {
      const output = join(root, "dist");

      assert.deepEqual((await readdir(output)).sort(), ["capabilities", "families", "index.d.ts", "index.js", "shared"]);
      for (const target of [...publicTargets, ...privateModulePaths]) {
        for (const extension of ["js", "d.ts"]) {
          const artefact = await lstat(join(output, `${target}.${extension}`));

          assert.equal(artefact.isFile(), true, `${target}.${extension}`);
        }
      }

      for (const target of retiredModules) {
        for (const extension of ["js", "d.ts"]) {
          await assert.rejects(lstat(join(output, `${target}.${extension}`)), { code: "ENOENT" });
        }
      }

      for (const previousDirectory of [
        "capabilities/activatable", "capabilities/api", "capabilities/checkable", "capabilities/exclusive-openable-group",
        "capabilities/exclusive-opening", "capabilities/openable", "capabilities/opening/exclusive-openable-group", "capabilities/opening/openable",
        "capabilities/progressible", "families/api", "families/switch", "families/definitions",
        "families/api/number-field", "families/api/text-field", "families/number-field", "families/text-field",
        ...familyAggregateKeys.map((name) => `families/${name}/definitions`),
      ]) {
        await assert.rejects(lstat(join(output, previousDirectory)), { code: "ENOENT" });
      }
    }

    assert.deepEqual(manifest.dependencies, { "@luscious-garden/protea-core": coreManifest.version });
    assert.equal(manifest.peerDependencies, undefined);
    assert.equal(manifest.optionalDependencies, undefined);

    const runtimeFixture = join(consumer, "runtime.mjs");
    await writeFile(runtimeFixture, `
      import assert from "node:assert/strict";
      import { createRequire } from "node:module";
      import { fileURLToPath } from "node:url";
      import { Component, ComponentBase, Scope } from "@luscious-garden/protea-core";
      const components = await import("@luscious-garden/protea-components");
      function createDetached(api, options) {
        const { create } = api;
        return create(options);
      }

      function assertDirectComponent(instance, component, property) {
        assert.equal(instance.identity, component.identity);
        assert.equal("definition" in instance, false);
        assert.equal("definition" in component, false);
        assert.equal(instance instanceof component, true);
        assert.equal(instance instanceof ComponentBase, true);
        assert.equal(Object.getPrototypeOf(instance), component.prototype);
        assert.equal(Object.isSealed(instance), true);
        assert.equal(Object.hasOwn(instance, property), false);
        const descriptor = Object.getOwnPropertyDescriptor(component.prototype, property);
        assert.equal(typeof descriptor.get, "function");
        assert.equal(descriptor.set, undefined);
        assert.equal(descriptor.enumerable, false);
        assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "then"), {
          value: undefined, writable: false, enumerable: false, configurable: false,
        });
      }
      const componentsEntry = import.meta.resolve("@luscious-garden/protea-components");
      const resolveComponentsDependency = createRequire(componentsEntry);
      assert.equal(
        resolveComponentsDependency.resolve("@luscious-garden/protea-core"),
        fileURLToPath(import.meta.resolve("@luscious-garden/protea-core")),
      );
      assert.deepEqual(Object.keys(components).sort(), [
        "Accordion", "AccordionComponent", "Activation", "Button", "ButtonComponent",
        "Checkbox", "CheckboxComponent", "Checking", "ColourInput", "ColourInputComponent",
        "DateInput", "DateInputComponent", "DecimalInput", "DecimalInputComponent", "Dialog", "DialogComponent", "DiscoverableProgress",
        "ExclusiveOpening", "FileInput", "FileInputComponent", "Input", "InputComponent", "Inputting",
        "LocalDateTimeInput", "LocalDateTimeInputComponent",
        "Meter", "Modal", "ModalComponent", "MultipleAccordion", "MultipleAccordionComponent", "MultipleOpening",
        "MultipleSelect", "MultipleSelectComponent",
        "NumberInput", "NumberInputComponent", "Opening", "PositiveNumberInput", "PositiveNumberInputComponent",
        "Progress", "RadioGroup", "RadioGroupComponent",
        "Select", "SelectComponent", "Sidebar", "SidebarComponent", "Tabs", "TabsComponent",
        "TextInput", "TextInputComponent", "TimeInput", "TimeInputComponent", "ToggleButton", "ToggleButtonComponent",
        "activatableResultStatuses", "capabilityRejectionReasons",
        "checkableResultStatuses", "discoverableProgressRejectionReasons", "exclusiveOpenableGroupResultStatuses", "inputtableResultStatuses", "multipleSelectResultStatuses",
        "openableResultStatuses",
        "progressReadingModes", "progressibleResultStatuses", "radioGroupResultStatuses", "selectResultStatuses", "tabsResultStatuses",
      ]);
      assert.equal(typeof components.Activation.create, "function");
      assert.equal(typeof components.Checkbox.create, "function");
      assert.equal(typeof components.Checking.create, "function");
      assert.equal(typeof components.Input.create, "function");
      assert.equal(typeof components.Inputting.create, "function");
      assert.equal(typeof components.Opening.create, "function");
      assert.equal(typeof components.Progress.create, "function");
      assert.deepEqual(components.openableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.checkableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.exclusiveOpenableGroupResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.inputtableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.progressibleResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.activatableResultStatuses, { activated: "activated", rejected: "rejected" });
      assert.deepEqual(components.capabilityRejectionReasons, { disposed: "disposed", busy: "busy", denied: "denied" });
      for (const value of Object.values(components)) { assert.equal(Object.isFrozen(value), true); }
      const statusVocabularies = Object.entries(components)
        .filter(([name]) => name.endsWith("ResultStatuses"))
        .map(([, vocabulary]) => vocabulary);
      assert.equal(new Set(statusVocabularies).size, statusVocabularies.length);

      const families = await import("@luscious-garden/protea-components/families");
      assert.deepEqual(Object.keys(families).sort(), [
        "Accordion", "AccordionComponent", "Button", "ButtonComponent", "Checkbox", "CheckboxComponent",
        "ColourInput", "ColourInputComponent", "DateInput", "DateInputComponent", "DecimalInput", "DecimalInputComponent",
        "Dialog", "DialogComponent", "FileInput", "FileInputComponent", "Input", "InputComponent",
        "LocalDateTimeInput", "LocalDateTimeInputComponent",
        "Modal", "ModalComponent", "MultipleAccordion", "MultipleAccordionComponent",
        "MultipleSelect", "MultipleSelectComponent",
        "NumberInput", "NumberInputComponent", "PositiveNumberInput", "PositiveNumberInputComponent",
        "RadioGroup", "RadioGroupComponent", "Select", "SelectComponent",
        "Sidebar", "SidebarComponent", "Tabs", "TabsComponent", "TextInput", "TextInputComponent",
        "TimeInput", "TimeInputComponent", "ToggleButton", "ToggleButtonComponent", "multipleSelectResultStatuses", "radioGroupResultStatuses", "selectResultStatuses",
        "tabsResultStatuses",
      ]);
      for (const [name, value] of Object.entries(families)) {
        assert.equal(value, components[name]);
        if (Object.hasOwn(value, "create")) {
          assert.equal(typeof value, "object");
          assert.deepEqual(Object.keys(value), ["create"]);
          assert.equal(typeof value.create, "function");
          assert.equal(Object.isFrozen(value), true);
          assert.throws(() => Reflect.construct(value, []), TypeError);
        } else if (name.endsWith("Component")) {
          assert.deepEqual(Object.keys(value), ["identity"]);
          assert.equal(Object.isFrozen(value.identity), true);
        }
      }

      for (const [familyKey, members] of Object.entries(${JSON.stringify(familyMembers)})) {
        const aggregate = await import("@luscious-garden/protea-components/families/" + familyKey);
        const expected = {};
        for (const member of members) {
          Object.assign(expected, await import("@luscious-garden/protea-components/" + member));
        }
        assert.deepEqual(Object.keys(aggregate).sort(), Object.keys(expected).sort());
        for (const [name, value] of Object.entries(expected)) {
          assert.equal(value, aggregate[name]);
          assert.equal(value, families[name]);
        }
      }

      const capabilities = await import("@luscious-garden/protea-components/capabilities");
      assert.deepEqual(Object.keys(capabilities).sort(), [
        "Activation", "Checking", "DiscoverableProgress", "ExclusiveOpening", "Inputting", "Meter", "MultipleOpening", "Opening", "Progress", "activatableResultStatuses",
        "capabilityRejectionReasons", "checkableResultStatuses", "discoverableProgressRejectionReasons", "exclusiveOpenableGroupResultStatuses",
        "inputtableResultStatuses", "openableResultStatuses", "progressReadingModes", "progressibleResultStatuses",
      ]);
      for (const name of Object.keys(capabilities)) {
        assert.equal(capabilities[name], components[name]);
        assert.equal(Object.isFrozen(capabilities[name]), true);
      }
      const capabilityEntries = {};
      for (const [name, expected] of [
        ["activation", ["Activation", "activatableResultStatuses"]],
        ["checking", ["Checking", "checkableResultStatuses"]],
        ["opening/exclusive", ["ExclusiveOpening", "exclusiveOpenableGroupResultStatuses"]],
        ["opening/multiple", ["MultipleOpening"]],
        ["inputting", ["Inputting", "inputtableResultStatuses"]],
        ["meter", ["Meter"]],
        ["opening", ["Opening", "openableResultStatuses"]],
        ["progress", ["Progress", "progressibleResultStatuses"]],
        ["progress/discoverable", ["DiscoverableProgress", "discoverableProgressRejectionReasons", "progressReadingModes"]],
      ]) {
        const entry = await import("@luscious-garden/protea-components/capabilities/" + name);
        assert.deepEqual(Object.keys(entry).sort(), expected);
        for (const key of expected) {
          assert.equal(entry[key], capabilities[key]);
          assert.equal(entry[key], components[key]);
        }
        capabilityEntries[name] = entry;
      }
      const capabilityScope = Scope.create();
      const activation = capabilityEntries.activation.Activation.create(capabilityScope);
      const opening = capabilityEntries.opening.Opening.create(capabilityScope, { control: "internal" });
      const checking = capabilityEntries.checking.Checking.create(capabilityScope, { control: "internal" });
      const group = capabilityEntries["opening/exclusive"].ExclusiveOpening.create(capabilityScope, { memberKeys: ["details"] });
      const multipleGroup = capabilityEntries["opening/multiple"].MultipleOpening.create(capabilityScope, { memberKeys: ["first", "second"] });
      const progress = capabilityEntries.progress.Progress.create(capabilityScope, { total: 2 });
      const discovered = capabilityEntries["progress/discoverable"].DiscoverableProgress.create(capabilityScope);
      const meter = capabilityEntries.meter.Meter.create(capabilityScope, { min: -10, max: 10, initialValue: 0 });
      const volumeOptions = {
        initialValue: 50,
        accepts: (value) => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 100,
      };
      const editable = capabilityEntries.inputting.Inputting.create(capabilityScope, volumeOptions);
      assert.deepEqual(activation.activate(), { status: "activated" });
      assert.deepEqual(opening.open(), { status: "changed" });
      assert.equal(checking.isChecked, false);
      assert.deepEqual(checking.requestChecked(true), { status: "changed" });
      assert.equal(opening.isOpen, true);
      assert.deepEqual(group.requestOpen("details", true), { status: "changed" });
      assert.equal(group.openKey, "details");
      assert.deepEqual(multipleGroup.requestOpen("first", true), { status: "changed" });
      assert.deepEqual(multipleGroup.requestOpen("second", true), { status: "changed" });
      assert.deepEqual(multipleGroup.openKeys, ["first", "second"]);
      assert.deepEqual(progress.report(2), { status: "changed" });
      assert.equal(progress.value, 2);
      assert.deepEqual(discovered.reading, { mode: "indeterminate" });
      assert.deepEqual(discovered.discoverTotal(3), { status: "changed" });
      assert.deepEqual(discovered.reading, { mode: "determinate", value: 0, total: 3 });
      assert.deepEqual(meter.report(-7.5), { status: "changed" });
      assert.equal(meter.value, -7.5);
      assert.equal(editable.value, 50);
      assert.deepEqual(editable.requestValue(75), { status: "changed" });
      assert.deepEqual(editable.requestValue(75), { status: "unchanged" });
      assert.deepEqual(editable.requestValue(120), { status: "rejected", reason: "denied" });
      capabilityScope.dispose();
      assert.deepEqual(activation.activate(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(opening.close(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(checking.requestChecked(false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(group.requestOpen("details", false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(multipleGroup.requestOpen("first", false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(multipleGroup.openKeys, ["first", "second"]);
      assert.deepEqual(progress.report(1), { status: "rejected", reason: "disposed" });
      assert.deepEqual(meter.report(0), { status: "rejected", reason: "disposed" });
      assert.deepEqual(editable.requestValue(25), { status: "rejected", reason: "disposed" });
      assert.equal(editable.value, 75);

      class Volume extends ComponentBase {
        static identity = Object.freeze({ namespace: "examples", name: "volume" });
        #editable;
        unit = "%";

        constructor(context) {
          super(context);
          this.#editable = capabilityEntries.inputting.Inputting.create(context.scope, volumeOptions);
          this.requestValue = this.#editable.requestValue.bind(this.#editable);
          this.subscribeValueChange = this.#editable.subscribeValueChange.bind(this.#editable);
        }

        get value() { return this.#editable.value; }
      }

      const volume = Component.create(Volume, undefined);
      const secondVolume = Component.create(Volume, undefined);
      assertDirectComponent(volume, Volume, "value");
      assertDirectComponent(secondVolume, Volume, "value");
      const volumeChanges = [];
      const releaseVolume = volume.subscribeValueChange((change) => {
        assert.equal(volume.value, change.current);
        assert.equal(Object.isFrozen(change), true);
        volumeChanges.push(change);
      });
      assert.equal(volume.identity, Volume.identity);
      assert.equal(volume.unit, "%");
      assert.equal(volume.value, 50);
      assert.deepEqual(volume.requestValue(75), { status: "changed" });
      assert.deepEqual(volume.requestValue(75), { status: "unchanged" });
      assert.deepEqual(volume.requestValue(120), { status: "rejected", reason: "denied" });
      assert.deepEqual(volumeChanges, [{ previous: 50, current: 75 }]);
      volume.dispose();
      releaseVolume();
      assert.equal(volume.value, 75);
      assert.deepEqual(volume.requestValue(25), { status: "rejected", reason: "disposed" });
      assert.equal(secondVolume.lifecycle, "active");
      assert.equal(secondVolume.value, 50);
      secondVolume.dispose();

      const button = components.Button.create({ initialDisabled: true });
      const explicit = Component.create(components.ButtonComponent, { initialDisabled: true });
      assert.equal(button.identity, components.ButtonComponent.identity);
      assert.equal(explicit.identity, button.identity);
      assert.deepEqual(button.identity, { namespace: "protea", name: "button" });
      assert.notEqual(explicit, button);
      assert.equal(Object.isSealed(button), true);
      assert.equal(Object.isSealed(explicit), true);
      assert.equal(button.lifecycle, "active");
      assert.equal(explicit.lifecycle, "active");
      assert.deepEqual(button.activate(), { status: "rejected", reason: "denied" });
      assert.deepEqual(explicit.activate(), { status: "rejected", reason: "denied" });
      button.setDisabled(false);
      assert.equal(explicit.isDisabled, true);
      assert.deepEqual(button.activate(), { status: "activated" });
      button.dispose();
      assert.deepEqual(button.activate(), { status: "rejected", reason: "disposed" });
      assert.equal(explicit.lifecycle, "active");
      explicit.setDisabled(false);
      assert.deepEqual(explicit.activate(), { status: "activated" });
      explicit.dispose();
      assert.deepEqual(explicit.activate(), { status: "rejected", reason: "disposed" });

      for (const name of ["Button", "Checkbox", "Modal", "Sidebar"]) {
        const family = name.toLowerCase();
        const entry = await import("@luscious-garden/protea-components/" + family);
        assert.deepEqual(Object.keys(entry), [name, name + "Component"]);

        const api = entry[name];
        const component = entry[name + "Component"];
        assert.equal(api, components[name]);
        assert.equal(component, components[name + "Component"]);
        assert.equal(Object.isFrozen(api), true);
        assert.equal(Object.isFrozen(component), true);
        assert.equal(Object.isFrozen(component.identity), true);
        assert.deepEqual(component.identity, { namespace: "protea", name: family });
        assert.deepEqual(Object.keys(api), ["create"]);
        assert.equal("create" in component, false);
        assert.equal("identity" in api, false);

        const options = name === "Button" ? { initialDisabled: true } : { control: "internal" };
        const convenient = createDetached(api, options);
        const direct = Component.create(component, options);
        assert.notEqual(convenient, direct);
        assert.equal(convenient.identity, component.identity);
        assert.equal(direct.identity, component.identity);
        const property = name === "Button" ? "isDisabled" : name === "Checkbox" ? "isChecked" : "isOpen";
        assertDirectComponent(convenient, component, property);
        assertDirectComponent(direct, component, property);
        assert.equal(convenient.lifecycle, "active");
        assert.equal(direct.lifecycle, "active");

        if (name === "Button") {
          convenient.setDisabled(false);
          assert.equal(direct.isDisabled, true);
          assert.deepEqual(convenient.activate(), { status: "activated" });
          convenient.dispose();
          assert.deepEqual(convenient.activate(), { status: "rejected", reason: "disposed" });
          assert.equal(direct.lifecycle, "active");
          direct.setDisabled(false);
          assert.deepEqual(direct.activate(), { status: "activated" });
        } else if (name === "Checkbox") {
          assert.deepEqual(convenient.requestChecked(true), { status: "changed" });
          assert.equal(direct.isChecked, false);
          convenient.dispose();
          assert.deepEqual(convenient.requestChecked(false), { status: "rejected", reason: "disposed" });
          assert.equal(direct.lifecycle, "active");
          assert.deepEqual(direct.requestChecked(true), { status: "changed" });
        } else {
          assert.deepEqual(convenient.open(), { status: "changed" });
          assert.equal(direct.isOpen, false);
          convenient.dispose();
          assert.deepEqual(convenient.close(), { status: "rejected", reason: "disposed" });
          assert.equal(direct.lifecycle, "active");
          assert.deepEqual(direct.open(), { status: "changed" });
        }

        assert.equal(convenient.lifecycle, "disposed");
        direct.dispose();
        assert.equal(direct.lifecycle, "disposed");
      }

      const dialogEntry = await import("@luscious-garden/protea-components/dialog");
      const { Dialog, DialogComponent } = dialogEntry;
      assert.deepEqual(Object.keys(dialogEntry), ["Dialog", "DialogComponent"]);
      assert.deepEqual(DialogComponent.identity, { namespace: "protea", name: "dialog" });
      const editor = createDetached(Dialog, { canClose: () => false });
      const directDialog = Component.create(DialogComponent, undefined);
      assertDirectComponent(editor, DialogComponent, "outcome");
      assertDirectComponent(directDialog, DialogComponent, "isOpen");
      assert.notEqual(editor, directDialog);
      const dialogChanges = [];
      editor.subscribeOpenChange((change) => dialogChanges.push(change));
      assert.deepEqual(editor.open(), { status: "changed" });
      assert.equal(directDialog.isOpen, false);
      assert.deepEqual(editor.close(), { status: "rejected", reason: "denied" });
      assert.deepEqual(editor.complete("draft"), { status: "changed" });
      assert.deepEqual(dialogChanges, [
        { previous: false, current: true, outcome: undefined },
        { previous: true, current: false, outcome: { kind: "completed", value: "draft" } },
      ]);
      assert.equal(editor.outcome, dialogChanges[1].outcome);
      editor.dispose();
      assert.equal(directDialog.lifecycle, "active");
      assert.deepEqual(directDialog.open(), { status: "changed" });
      assert.deepEqual(directDialog.reconcileClose(), { status: "changed" });
      assert.deepEqual(directDialog.outcome, { kind: "host-closed" });
      directDialog.dispose();

      const toggleEntry = await import("@luscious-garden/protea-components/button/toggle");
      assert.deepEqual(Object.keys(toggleEntry), ["ToggleButton", "ToggleButtonComponent"]);
      assert.equal(toggleEntry.ToggleButtonComponent, components.ToggleButtonComponent);
      assert.deepEqual(toggleEntry.ToggleButtonComponent.identity, { namespace: "protea", name: "toggle-button" });

      const convenientToggle = createDetached(toggleEntry.ToggleButton, { initialPressed: true, initialDisabled: true });
      const directToggle = Component.create(toggleEntry.ToggleButtonComponent, undefined);
      assert.notEqual(convenientToggle, directToggle);
      assert.equal(convenientToggle.identity, toggleEntry.ToggleButtonComponent.identity);
      assert.equal(directToggle.identity, toggleEntry.ToggleButtonComponent.identity);
      assertDirectComponent(convenientToggle, toggleEntry.ToggleButtonComponent, "isPressed");
      assertDirectComponent(directToggle, toggleEntry.ToggleButtonComponent, "isPressed");
      assert.equal(convenientToggle.isPressed, true);
      assert.deepEqual(convenientToggle.toggle(), { status: "rejected", reason: "denied" });
      assert.equal(directToggle.isPressed, false);
      assert.equal(directToggle.isDisabled, false);
      convenientToggle.setDisabled(false);
      assert.deepEqual(convenientToggle.toggle(), { status: "changed" });
      assert.equal(convenientToggle.isPressed, false);
      convenientToggle.dispose();
      assert.deepEqual(convenientToggle.toggle(), { status: "rejected", reason: "disposed" });
      assert.equal(directToggle.lifecycle, "active");
      assert.deepEqual(directToggle.toggle(), { status: "changed" });
      assert.equal(directToggle.isPressed, true);
      directToggle.dispose();

      const selectEntry = await import("@luscious-garden/protea-components/select");
      assert.deepEqual(Object.keys(selectEntry), ["Select", "SelectComponent", "selectResultStatuses"]);
      assert.equal(selectEntry.SelectComponent, components.SelectComponent);
      assert.equal(selectEntry.selectResultStatuses, components.selectResultStatuses);
      assert.deepEqual(selectEntry.selectResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.equal(Object.isFrozen(selectEntry.SelectComponent), true);
      assert.deepEqual(selectEntry.SelectComponent.identity, { namespace: "protea", name: "select" });
      function selectionAuthority(initial) {
        let selectedValue = initial;
        const listeners = new Set();
        return {
          get selectedValue() { return selectedValue; },
          requestSelection(next) {
            if (selectedValue === next) return true;
            const change = { previous: selectedValue, current: next };
            selectedValue = next;
            for (const listener of listeners) listener(change);
            return true;
          },
          subscribeSelectionChange(listener) { listeners.add(listener); return () => listeners.delete(listener); },
        };
      }
      const selectOptions = [{ value: "light" }, { value: "dark" }, { value: "system" }];
      const convenientSelect = createDetached(selectEntry.Select, { options: selectOptions, authority: selectionAuthority("system") });
      const directSelect = Component.create(selectEntry.SelectComponent, { options: selectOptions, authority: selectionAuthority("light") });
      assert.equal(convenientSelect.identity, selectEntry.SelectComponent.identity);
      assert.equal(directSelect.identity, convenientSelect.identity);
      assertDirectComponent(convenientSelect, selectEntry.SelectComponent, "selectedValue");
      assertDirectComponent(directSelect, selectEntry.SelectComponent, "selectedValue");
      assert.notEqual(convenientSelect, directSelect);
      assert.deepEqual(convenientSelect.requestSelection("dark"), { status: "changed" });
      assert.equal(directSelect.selectedValue, "light");
      convenientSelect.dispose();
      assert.deepEqual(convenientSelect.requestSelection("light"), { status: "rejected", reason: "disposed" });
      assert.equal(directSelect.lifecycle, "active");
      assert.deepEqual(directSelect.requestSelection("system"), { status: "changed" });
      directSelect.dispose();

      const multipleSelectEntry = await import("@luscious-garden/protea-components/select/multiple");
      assert.deepEqual(Object.keys(multipleSelectEntry), ["MultipleSelect", "MultipleSelectComponent", "multipleSelectResultStatuses"]);
      const { MultipleSelect, MultipleSelectComponent, multipleSelectResultStatuses } = multipleSelectEntry;
      assert.equal(MultipleSelect, families.MultipleSelect);
      assert.equal(MultipleSelectComponent, components.MultipleSelectComponent);
      assert.equal(multipleSelectResultStatuses, components.multipleSelectResultStatuses);
      assert.deepEqual(multipleSelectResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(MultipleSelectComponent.identity, { namespace: "protea", name: "multiple-select" });

      const convenientMultipleSelect = createDetached(MultipleSelect, { options: selectOptions });
      const directMultipleSelect = Component.create(MultipleSelectComponent, {
        options: selectOptions, initialSelectedValues: ["system", "light"],
      });
      assertDirectComponent(convenientMultipleSelect, MultipleSelectComponent, "selectedValues");
      assertDirectComponent(directMultipleSelect, MultipleSelectComponent, "selectedValues");
      assert.equal(convenientMultipleSelect.identity, MultipleSelectComponent.identity);
      assert.equal(directMultipleSelect.identity, convenientMultipleSelect.identity);
      assert.deepEqual(convenientMultipleSelect.selectedValues, []);
      assert.deepEqual(directMultipleSelect.selectedValues, ["light", "system"]);
      assert.deepEqual(convenientMultipleSelect.requestSelection(["system", "dark"]), { status: "changed" });
      convenientMultipleSelect.dispose();
      directMultipleSelect.dispose();

      const tabsEntry = await import("@luscious-garden/protea-components/tabs");
      assert.deepEqual(Object.keys(tabsEntry), ["Tabs", "TabsComponent", "tabsResultStatuses"]);
      assert.equal(tabsEntry.TabsComponent, components.TabsComponent);
      assert.equal(tabsEntry.tabsResultStatuses, components.tabsResultStatuses);
      assert.deepEqual(tabsEntry.tabsResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.equal(Object.isFrozen(tabsEntry.TabsComponent), true);
      assert.equal(Object.isFrozen(tabsEntry.TabsComponent.identity), true);
      assert.deepEqual(tabsEntry.TabsComponent.identity, { namespace: "protea", name: "tabs" });
      const tabsOptions = {
        tabs: [{ key: "preview", panelKey: "note-preview" }, { key: "history", panelKey: "note-history" }],
        initialTabKey: "preview",
      };
      const convenientTabs = createDetached(tabsEntry.Tabs, tabsOptions);
      const directTabs = Component.create(tabsEntry.TabsComponent, tabsOptions);
      assert.equal(convenientTabs.identity, tabsEntry.TabsComponent.identity);
      assert.equal(directTabs.identity, tabsEntry.TabsComponent.identity);
      assertDirectComponent(convenientTabs, tabsEntry.TabsComponent, "activeTab");
      assertDirectComponent(directTabs, tabsEntry.TabsComponent, "activeTab");
      assert.notEqual(directTabs, convenientTabs);
      assert.deepEqual(convenientTabs.requestSelection("history"), { status: "changed" });
      assert.equal(convenientTabs.activeTab.panelKey, "note-history");
      assert.equal(directTabs.activeTab.panelKey, "note-preview");
      convenientTabs.dispose();
      assert.equal(directTabs.lifecycle, "active");
      directTabs.dispose();

      const accordionEntry = await import("@luscious-garden/protea-components/accordion");
      assert.deepEqual(Object.keys(accordionEntry), ["Accordion", "AccordionComponent"]);
      const accordion = accordionEntry.AccordionComponent;
      assert.equal(accordion, components.AccordionComponent);
      assert.equal(accordion, families.AccordionComponent);
      assert.deepEqual(Object.keys(accordion), ["identity"]);
      assert.deepEqual(Object.keys(accordionEntry.Accordion), ["create"]);
      assert.equal(Object.isFrozen(accordion), true);
      assert.equal(Object.isFrozen(accordion.identity), true);
      assert.deepEqual(accordion.identity, { namespace: "protea", name: "accordion" });
      const accordionOptions = { sectionKeys: ["first", "second"] };
      const convenientAccordion = createDetached(accordionEntry.Accordion, accordionOptions);
      const directAccordion = Component.create(accordion, { ...accordionOptions, initialOpenKey: "first" });
      assert.equal(convenientAccordion.openKey, null);
      assert.equal(directAccordion.openKey, "first");
      assert.equal(convenientAccordion.identity, directAccordion.identity);
      assertDirectComponent(convenientAccordion, accordion, "openKey");
      assertDirectComponent(directAccordion, accordion, "openKey");
      convenientAccordion.dispose();
      assert.equal(directAccordion.lifecycle, "active");
      directAccordion.dispose();

      const multipleEntry = await import("@luscious-garden/protea-components/accordion/multiple");
      const multiple = multipleEntry.MultipleAccordionComponent;
      assert.deepEqual(Object.keys(multipleEntry), ["MultipleAccordion", "MultipleAccordionComponent"]);
      assert.equal(multiple, components.MultipleAccordionComponent);
      assert.equal(multiple, families.MultipleAccordionComponent);
      assert.deepEqual(Object.keys(multiple), ["identity"]);
      assert.deepEqual(Object.keys(multipleEntry.MultipleAccordion), ["create"]);
      assert.notEqual(multiple, accordion);
      assert.equal(Object.isFrozen(multiple), true);
      assert.equal(Object.isFrozen(multiple.identity), true);
      assert.deepEqual(multiple.identity, { namespace: "protea", name: "multiple-accordion" });

      const convenientMultiple = createDetached(multipleEntry.MultipleAccordion, accordionOptions);
      const directMultiple = Component.create(multiple, { ...accordionOptions, initialOpenKeys: ["second", "first"] });
      assert.equal(convenientMultiple.identity, multiple.identity);
      assert.equal(directMultiple.identity, convenientMultiple.identity);
      assertDirectComponent(convenientMultiple, multiple, "openKeys");
      assertDirectComponent(directMultiple, multiple, "openKeys");
      assert.deepEqual(convenientMultiple.openKeys, []);
      assert.deepEqual(directMultiple.openKeys, ["first", "second"]);
      convenientMultiple.dispose();
      directMultiple.dispose();

      const inputFamily = await import("@luscious-garden/protea-components/families/input");
      assert.deepEqual(Object.keys(inputFamily), [
        "ColourInput", "ColourInputComponent", "DateInput", "DateInputComponent", "DecimalInput", "DecimalInputComponent",
        "FileInput", "FileInputComponent", "Input", "InputComponent",
        "LocalDateTimeInput", "LocalDateTimeInputComponent",
        "NumberInput", "NumberInputComponent", "PositiveNumberInput", "PositiveNumberInputComponent",
        "TextInput", "TextInputComponent", "TimeInput", "TimeInputComponent",
      ]);

      const colourEntry = await import("@luscious-garden/protea-components/input/colour");
      assert.deepEqual(Object.keys(colourEntry), ["ColourInput", "ColourInputComponent"]);
      for (const [name, value] of Object.entries(colourEntry)) {
        assert.equal(value, inputFamily[name]);
        assert.equal(value, families[name]);
      }

      const decimalEntry = await import("@luscious-garden/protea-components/input/decimal");
      assert.deepEqual(Object.keys(decimalEntry), ["DecimalInput", "DecimalInputComponent"]);
      for (const [name, value] of Object.entries(decimalEntry)) {
        assert.equal(value, inputFamily[name]);
        assert.equal(value, families[name]);
      }
      assert.deepEqual(decimalEntry.DecimalInputComponent.identity, { namespace: "protea", name: "decimal-input" });
      const decimal = createDetached(decimalEntry.DecimalInput, { initialValue: "2.00", scale: 2 });
      assertDirectComponent(decimal, decimalEntry.DecimalInputComponent, "value");
      assert.equal(decimal.value, "2.00");
      decimal.dispose();

      const fileEntry = await import("@luscious-garden/protea-components/input/file");
      assert.deepEqual(Object.keys(fileEntry), ["FileInput", "FileInputComponent"]);
      for (const [name, value] of Object.entries(fileEntry)) {
        assert.equal(value, inputFamily[name]);
        assert.equal(value, families[name]);
      }

      const inputEntry = await import("@luscious-garden/protea-components/input");
      assert.deepEqual(Object.keys(inputEntry), ["Input", "InputComponent"]);
      const { InputComponent, Input } = inputEntry;
      assert.equal(InputComponent, components.InputComponent);
      assert.equal(InputComponent, families.InputComponent);
      assert.equal(InputComponent, inputFamily.InputComponent);
      assert.deepEqual(Object.keys(InputComponent), ["identity"]);
      assert.deepEqual(Object.keys(Input), ["create"]);
      assert.deepEqual(InputComponent.identity, { namespace: "protea", name: "input" });
      assert.equal(Object.isFrozen(InputComponent), true);
      assert.equal(Object.isFrozen(InputComponent.identity), true);

      const genericVolume = createDetached(Input, volumeOptions);
      const directVolume = Component.create(InputComponent, { ...volumeOptions, initialValue: 25 });
      const genericText = Input.create({ initialValue: "start", accepts: (value) => typeof value === "string" });
      assert.equal(genericVolume.identity, InputComponent.identity);
      assert.equal(directVolume.identity, InputComponent.identity);
      assert.equal(genericText.identity, InputComponent.identity);
      assertDirectComponent(genericVolume, InputComponent, "value");
      assertDirectComponent(directVolume, InputComponent, "value");
      assertDirectComponent(genericText, InputComponent, "value");
      assert.equal(Object.isSealed(genericVolume), true);
      assert.deepEqual(Object.keys(genericVolume).sort(), [
        "requestValue", "subscribeValueChange",
      ]);
      const valueDescriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(genericVolume), "value");
      assert.equal(typeof valueDescriptor.get, "function");
      assert.equal(valueDescriptor.set, undefined);

      const genericChanges = [];
      const { requestValue, subscribeValueChange } = genericVolume;
      const releaseGenericVolume = subscribeValueChange((change) => {
        assert.equal(genericVolume.value, change.current);
        assert.equal(Object.isFrozen(change), true);
        genericChanges.push(change);
      });
      assert.equal(genericVolume.value, 50);
      assert.deepEqual(requestValue(75), { status: "changed" });
      assert.deepEqual(requestValue(75), { status: "unchanged" });
      assert.deepEqual(requestValue(120), { status: "rejected", reason: "denied" });
      assert.deepEqual(genericChanges, volumeChanges);
      assert.deepEqual(genericText.requestValue("next"), { status: "changed" });
      assert.equal(genericText.value, "next");
      assert.equal(directVolume.value, 25);
      genericVolume.dispose();
      releaseGenericVolume();
      assert.equal(genericVolume.value, 75);
      assert.deepEqual(requestValue(50), { status: "rejected", reason: "disposed" });
      assert.throws(() => subscribeValueChange(() => {}));
      assert.equal(directVolume.lifecycle, "active");
      assert.equal(genericText.lifecycle, "active");
      directVolume.dispose();
      genericText.dispose();

      const textInputEntry = await import("@luscious-garden/protea-components/input/text");
      assert.deepEqual(Object.keys(textInputEntry), ["TextInput", "TextInputComponent"]);
      const { TextInputComponent } = textInputEntry;
      assert.equal(TextInputComponent, families.TextInputComponent);
      assert.equal(TextInputComponent, components.TextInputComponent);
      assert.equal(TextInputComponent, inputFamily.TextInputComponent);
      assert.deepEqual(TextInputComponent.identity, { namespace: "protea", name: "text-input" });

      const title = createDetached(inputFamily.TextInput);
      const body = Component.create(TextInputComponent, { initialValue: "Body" });
      assert.equal(title.identity, TextInputComponent.identity);
      assert.equal(body.identity, TextInputComponent.identity);
      assertDirectComponent(title, TextInputComponent, "value");
      assertDirectComponent(body, TextInputComponent, "value");
      assert.equal(title.value, "");
      assert.equal(body.value, "Body");
      assert.deepEqual(title.requestValue("Title"), { status: "changed" });
      assert.equal(title.value, "Title");
      assert.equal(body.value, "Body");
      title.dispose();
      assert.equal(body.lifecycle, "active");
      body.dispose();

      const numberInputEntry = await import("@luscious-garden/protea-components/input/number");
      assert.deepEqual(Object.keys(numberInputEntry), ["NumberInput", "NumberInputComponent"]);
      const { NumberInputComponent } = numberInputEntry;
      assert.equal(NumberInputComponent, families.NumberInputComponent);
      assert.equal(NumberInputComponent, inputFamily.NumberInputComponent);
      assert.deepEqual(NumberInputComponent.identity, { namespace: "protea", name: "number-input" });

      const numeric = createDetached(inputFamily.NumberInput, { initialValue: -0 });
      const directNumber = Component.create(NumberInputComponent, { initialValue: -7 });
      assert.equal(numeric.identity, NumberInputComponent.identity);
      assert.equal(directNumber.identity, NumberInputComponent.identity);
      assertDirectComponent(numeric, NumberInputComponent, "value");
      assertDirectComponent(directNumber, NumberInputComponent, "value");
      assert.equal(numeric.value, 0);
      assert.deepEqual(numeric.requestValue(12), { status: "changed" });
      assert.equal(directNumber.value, -7);
      numeric.dispose();
      assert.equal(directNumber.lifecycle, "active");
      directNumber.dispose();

      const positiveNumberEntry = await import("@luscious-garden/protea-components/input/positive-number");
      assert.deepEqual(Object.keys(positiveNumberEntry), ["PositiveNumberInput", "PositiveNumberInputComponent"]);
      for (const [name, value] of Object.entries(positiveNumberEntry)) {
        assert.equal(value, inputFamily[name]);
        assert.equal(value, families[name]);
      }
      assert.deepEqual(positiveNumberEntry.PositiveNumberInputComponent.identity, {
        namespace: "protea", name: "positive-number-input",
      });

      const radioGroupEntry = await import("@luscious-garden/protea-components/radio-group");
      assert.deepEqual(Object.keys(radioGroupEntry), ["RadioGroup", "RadioGroupComponent", "radioGroupResultStatuses"]);
      assert.equal(radioGroupEntry.RadioGroupComponent, families.RadioGroupComponent);
      assert.equal(radioGroupEntry.radioGroupResultStatuses, families.radioGroupResultStatuses);
      assert.deepEqual(radioGroupEntry.radioGroupResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(radioGroupEntry.RadioGroupComponent.identity, { namespace: "protea", name: "radio-group" });
      const radios = createDetached(radioGroupEntry.RadioGroup, { choices: [{ key: "first" }] });
      assertDirectComponent(radios, radioGroupEntry.RadioGroupComponent, "selectedKey");
      radios.dispose();

      for (const suffix of [
        "api", "factory", "button/primary", "button/toggle/runtime", "capabilities/opening/primary", "capabilities/openable", "capabilities/exclusive-opening",
        "families/switch", "switch", "definitions/switch", "capabilities/checkable", "shared", "package.json",
        "dist/index.js",
        "dist/api/button.api.js", "dist/api/checking.api.js", "dist/api/modal.api.js", "dist/api/sidebar.api.js", "dist/api/switch.api.js",
        "dist/shared/runtime/observation-listeners.js",
        "definitions", "families/index", "families/definitions", "families/button/toggle", "definitions/index", "definitions/unknown", "definitions/accordion/unknown",
        "definitions/accordion/accordion", "dist/api/families/index.js", "dist/api/definitions/index.js",
        "dist/api/definitions/accordion/multiple.definition.js",
        "definitions/multiple-accordion", "accordion/exclusive", "accordion/unknown", "accordion/definitions",
        "instances/button", "button/runtime", "toggle-button", "definitions/toggle-button",
        "text-field", "number-field", "definitions/text-field", "definitions/number-field",
        "text-input", "number-input", "colour-input", "file-input", "input/unknown",
        "unknown", "opening", "checking", "activation",
        "progress", "definitions/progress", "capabilities/progressing",
        "dist/api/capabilities/progress.api.js", "dist/capabilities/progressible/runtime/progressible.js",
        "api/button.api", "families/button/definitions/button.definition",
        "api/families/button.api", "dist/api/families/button.api.js",
        "capabilities/shared", "capabilities/index", "capabilities/index.js", "capabilities/activation.api",
        "capabilities/api", "capabilities/api/opening", "capabilities/opening/exclusive-opening",
        "capabilities/contracts/activation-api.contract", "capabilities/activatable/runtime/activatable",
        "api/capabilities/activation.api", "dist/api/capabilities/index.js", "dist/api/capabilities/activation.api.js",
        "families/modal/definitions/modal.definition", "families/sidebar/definitions/sidebar.definition",
        "families/switch/definitions/switch.definition", "definitions/button.definition.js",
        "dist/families/button/definitions/button.definition.js", "dist/families/modal/definitions/modal.definition.js",
        "dist/families/sidebar/definitions/sidebar.definition.js", "dist/families/switch/definitions/switch.definition.js",
        "families/select/definitions/select.definition", "api/families/select.api",
        "dist/families/select/definitions/select.definition.js",
        "families/tabs/definitions/tabs.definition", "api/families/tabs.api",
        "dist/families/tabs/definitions/tabs.definition.js",
        "exclusive-opening", "capabilities/accordion", "capabilities/exclusive-openable-group",
        "dist/api/capabilities/exclusive-opening.api.js",
        "capability-lifetime", "capabilities/capability-lifetime", "capabilities/shared/runtime/capability-lifetime",
        ...${JSON.stringify(constructionKeys.map((key) => `definitions/${key}`))},
        ...${JSON.stringify([...publicTargets, ...retiredCapabilityTargets, ...retiredEntryTargets, ...retiredMemberTargets, ...retiredSurfaceTargets, ...retiredModelTargets]
          .flatMap((target) => [target, `dist/${target}.js`]))},
        ...${JSON.stringify(privateModulePaths.map((target) => `dist/${target}.js`))},
        ...${JSON.stringify(familyAggregateKeys.map((name) => `dist/families/${name}/api/${name}.api.js`))},
        "dist/families/accordion/definitions/accordion.definition.js",
        "dist/families/accordion/definitions/multiple-accordion.definition.js",
      ]) {
        await assert.rejects(import("@luscious-garden/protea-components/" + suffix), { code: "ERR_MODULE_NOT_FOUND" }, suffix);
      }
    `);

    const runtime = runNode([runtimeFixture], consumer);
    assert.equal(runtime.status, 0, `${runtime.stdout}\n${runtime.stderr}`);
    assert.equal(runtime.stdout, "");
    assert.equal(runtime.stderr, "");

    const installedDist = await realpath(join(installed, "dist"));
    const isolationProbe = `
      import assert from "node:assert/strict";
      import { registerHooks } from "node:module";

      const [specifier, expected, excluded, exact] = process.argv.slice(1);
      const loaded = new Set();
      const hooks = registerHooks({
        load(url, context, nextLoad) {
          const result = nextLoad(url, context);
          loaded.add(url);
          return result;
        },
      });

      try {
        await import(specifier);
      } finally {
        hooks.deregister();
      }

      for (const url of JSON.parse(expected)) {
        assert.ok(loaded.has(url), "Expected to load " + url);
      }
      for (const url of JSON.parse(excluded)) {
        assert.equal(loaded.has(url), false, "Unexpected module " + url);
      }
      if (exact === "true") {
        assert.deepEqual(loaded, new Set(JSON.parse(expected)));
      }
    `;

    const inputtingFactory = "capabilities/inputting/index";
    const inputtableRuntime = "capabilities/inputting/primary/runtime/inputtable";
    const meterRuntime = "capabilities/meter/primary/runtime/meter-reading";
    const progressRuntime = "capabilities/progress/primary/runtime/progressible";
    const discoverableProgressRuntime = "capabilities/progress/discoverable/runtime/discoverable-progressible";
    const confirmedValueRuntime = "capabilities/inputting/primary/runtime/internal/confirmed-value";
    const inputClass = classTargets.input;
    const numberInputClass = classTargets["input/number"];
    const textInputClass = classTargets["input/text"];
    const moduleUrls = (targets) => targets.map((target) => pathToFileURL(join(installedDist, `${target}.js`)).href);

    const focusedIsolation = new Map([
      ["capabilities/opening", [openingRuntime], [exclusiveOpeningRuntime, multipleOpeningRuntime]],
      ["capabilities/opening/exclusive", [exclusiveOpeningRuntime], [openingRuntime, multipleOpeningRuntime]],
      ["capabilities/opening/multiple", [multipleOpeningRuntime], [openingRuntime, exclusiveOpeningRuntime]],
      ["capabilities/meter", [meterRuntime], [progressRuntime, discoverableProgressRuntime]],
      ["capabilities/progress", [progressRuntime], [meterRuntime, discoverableProgressRuntime]],
      ["capabilities/progress/discoverable", [discoverableProgressRuntime], [meterRuntime, progressRuntime]],
      ["capabilities/inputting", [inputtableRuntime, confirmedValueRuntime], [
        ...publicTargets.filter((target) => target !== inputtingFactory), inputClass, numberInputClass, textInputClass,
      ]],
      ["dialog", [openingRuntime], [exclusiveOpeningRuntime, multipleOpeningRuntime]],
      ["families/dialog", [openingRuntime], [exclusiveOpeningRuntime, multipleOpeningRuntime]],
      ["families/input", [inputtingFactory, inputtableRuntime, confirmedValueRuntime], []],
      ["input", [inputtingFactory, inputtableRuntime, confirmedValueRuntime], [numberInputClass, textInputClass]],
      [colourInputKey, [confirmedValueRuntime], [inputtingFactory, inputtableRuntime]],
      [decimalInputKey, [confirmedValueRuntime], [inputtingFactory, inputtableRuntime]],
      [fileInputKey, [], [inputtingFactory, inputtableRuntime, confirmedValueRuntime]],
      ["input/number", [confirmedValueRuntime], [textInputClass, inputtableRuntime, inputClass]],
      [positiveNumberInputKey, [confirmedValueRuntime], [textInputClass, inputtableRuntime, inputClass]],
      ["input/text", [confirmedValueRuntime], [numberInputClass, inputtableRuntime, inputClass]],
      ...temporalKeys.map((key) => [key, [confirmedValueRuntime], [inputtingFactory, inputtableRuntime]]),
    ].map(([leaf, expected, excluded]) => [leaf, { expected, excluded }]));

    const multiMemberAggregates = familyAggregateKeys
      .filter((key) => familyMembers[key].length > 1)
      .map((key) => `families/${key}/family.api`);
    const singletonAggregates = familyAggregateTargets.filter((target) => !multiMemberAggregates.includes(target));
    const allConstructionModules = [
      ...Object.values(classTargets), selectStateModule, selectCatalogueModule, colourValidator, decimalValueValidator,
      fileSelectionValidator,
      ...numericSupport,
      ...temporalSupport["input/local-date-time"],
    ];
    const supportingModules = {
      select: [selectStateModule, selectCatalogueModule],
      [multipleSelectKey]: [selectCatalogueModule],
      [colourInputKey]: [colourValidator],
      [decimalInputKey]: [decimalValueValidator],
      [fileInputKey]: [fileSelectionValidator],
      [numberInputKey]: numericSupport,
      [positiveNumberInputKey]: numericSupport,
      ...temporalSupport,
    };
    const constructionModules = (key) => [classTargets[key], ...(supportingModules[key] ?? [])];
    const familyBoundary = [
      ...constructionTargets, ...allConstructionModules, ...familyAggregateTargets, numberRulesTarget, decimalRulesTarget,
      "families/index", "index", "capabilities/index",
    ];
    const allFamilyMembers = [...constructionTargets, ...allConstructionModules, ...multiMemberAggregates];
    const groupExcluded = [...singletonAggregates, numberRulesTarget, decimalRulesTarget];
    const routeIsolation = [
      [".", ["index", "families/index", "capabilities/index", ...allFamilyMembers, ...capabilityTargets], groupExcluded],
      ["families", ["families/index", ...allFamilyMembers], ["index", "capabilities/index", ...groupExcluded]],
      ["capabilities", ["capabilities/index", ...capabilityTargets], familyBoundary.filter((target) => target !== "capabilities/index")],
      [numberRulesKey, [numberRulesTarget, numberRulesRuntime], []],
      [decimalRulesKey, [decimalRulesTarget, decimalRulesRuntime, decimalValueValidator, numberSigns, optionsValidator], []],
    ];

    for (const key of constructionKeys) {
      const api = `families/${key}/index`;
      const construction = [api, ...constructionModules(key)];
      routeIsolation.push([key, construction, familyBoundary.filter((target) => !construction.includes(target))]);
    }

    for (const [key, members] of Object.entries(familyMembers)) {
      const expected = [
        `families/${key}/family.api`,
        ...members.flatMap((member) => [`families/${member}/index`, ...constructionModules(member)]),
      ];

      routeIsolation.push([`families/${key}`, expected, familyBoundary.filter((target) => !expected.includes(target))]);
    }

    for (const key of capabilities) {
      const entry = `capabilities/${key}/index`;

      routeIsolation.push([`capabilities/${key}`, [entry], [...familyBoundary, ...capabilityTargets.filter((target) => target !== entry)]]);
    }

    assert.deepEqual(routeIsolation.map(([leaf]) => leaf === "." ? leaf : `./${leaf}`).sort(), expectedRoutes);

    for (const [leaf, expected, excluded] of routeIsolation) {
      const focused = focusedIsolation.get(leaf);
      const requiredModules = [...new Set([...expected, ...(focused?.expected ?? [])])];
      const excludedModules = [...new Set([...excluded, ...(focused?.excluded ?? [])])];
      const specifier = leaf === "." ? "@luscious-garden/protea-components" : `@luscious-garden/protea-components/${leaf}`;

      const isolation = runNode([
        "--input-type=module", "--eval", isolationProbe, specifier,
        JSON.stringify(moduleUrls(requiredModules)), JSON.stringify(moduleUrls(excludedModules)),
        String(leaf === numberRulesKey || leaf === decimalRulesKey),
      ], consumer);

      assert.equal(isolation.status, 0, `${leaf}\n${isolation.stdout}\n${isolation.stderr}`);
    }

    const standaloneRules = runNode(["--input-type=module", "--eval", `
      import assert from "node:assert/strict";
      import * as rules from "@luscious-garden/protea-components/input/number/rules";

      assert.deepEqual(Object.keys(rules), ["NumberRules"]);
      const { NumberRules } = rules;
      for (const [candidate, expected] of [
        [-1, [true, true, false, false]],
        [-0, [true, true, false, true]],
        [0.5, [true, false, true, true]],
        [Number.MAX_VALUE, [true, false, true, true]],
        [Infinity, [false, false, false, false]],
        [NaN, [false, false, false, false]],
        ["1", [false, false, false, false]],
      ]) {
        assert.deepEqual([
          NumberRules.isFinite(candidate), NumberRules.isSafeInteger(candidate),
          NumberRules.isPositive(candidate), NumberRules.isNonNegative(candidate),
        ], expected);
      }

      const saved = [];
      for (const values of [["0"], ["-2"], ["1.5"], ["9007199254740992"], ["2x"], ["0", "1"], []]) {
        const form = new FormData();
        for (const value of values) { form.append("quantity", value); }

        const quantities = form.getAll("quantity");
        const [raw] = quantities;
        if (quantities.length === 1 && typeof raw === "string" && /^-?[0-9]+$/u.test(raw)) {
          const quantity = Number(raw);
          if (NumberRules.isSafeInteger(quantity) && NumberRules.isNonNegative(quantity)) {
            saved.push(quantity);
          }
        }
      }
      assert.deepEqual(saved, [0]);
    `], consumer);
    assert.equal(standaloneRules.status, 0, `${standaloneRules.stdout}\n${standaloneRules.stderr}`);
    assert.equal(standaloneRules.stdout, "");
    assert.equal(standaloneRules.stderr, "");

    const standaloneDecimalRules = runNode(["--input-type=module", "--eval", `
      import assert from "node:assert/strict";
      import * as rules from "@luscious-garden/protea-components/input/decimal/rules";

      assert.deepEqual(Object.keys(rules), ["DecimalRules"]);
      const { DecimalRules } = rules;
      assert.equal(DecimalRules.accepts("-0.00"), true);
      assert.equal(DecimalRules.accepts("-0.00", { sign: "positive" }), false);
      assert.equal(DecimalRules.accepts("-0.00", { sign: "non-negative" }), true);
      assert.equal(DecimalRules.accepts(2, { scale: 2 }), false);
      assert.throws(() => DecimalRules.accepts("2.00", { scale: -1 }), TypeError);
      assert.throws(() => DecimalRules.accepts("2.00", { sign: "> 0" }), TypeError);

      const exact = "9007199254740993.01";
      const saved = [];
      const submissions = [
        [exact], ["9007199254740993.02"], ["0.00"], ["-1.00"],
        ["2"], ["2.0"], ["2.001"], ["2.00x"], ["2.00", "3.00"], [],
        [new Blob(["2.00"])],
      ];
      for (const values of submissions) {
        const form = new FormData();
        for (const value of values) {
          form.append("amount", value);
        }

        const amounts = form.getAll("amount");
        const [raw] = amounts;
        if (amounts.length === 1 && DecimalRules.accepts(raw, { scale: 2, sign: "non-negative" })) {
          saved.push(raw);
        }
      }
      assert.deepEqual(saved, [exact, "9007199254740993.02", "0.00"]);
    `], consumer);
    assert.equal(standaloneDecimalRules.status, 0, `${standaloneDecimalRules.stdout}\n${standaloneDecimalRules.stderr}`);
    assert.equal(standaloneDecimalRules.stdout, "");
    assert.equal(standaloneDecimalRules.stderr, "");

    await checkConsumerTypes(consumer, {
      "capability-consumer.ts": await readFile(new URL("./capability-consumer.test.ts", import.meta.url), "utf8"),
      "family-consumer.ts": await readFile(new URL("./family-consumer.test.ts", import.meta.url), "utf8"),
    });
    await checkPublicDeclarations(consumer);

    const exampleDirectory = new URL("../../examples/web/", import.meta.url);
    const exampleFiles = (await readdir(exampleDirectory, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && entry.name.endsWith(".mjs"));
    const exampleSources = Object.fromEntries(await Promise.all(exampleFiles.map(async (entry) => [
      entry.name,
      await readFile(new URL(entry.name, exampleDirectory), "utf8"),
    ])));

    await checkConsumerTypes(consumer, exampleSources, {
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      allowJs: true,
      checkJs: true,
    });
  });
});

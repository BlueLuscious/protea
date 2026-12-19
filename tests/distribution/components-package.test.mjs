import assert from "node:assert/strict";
import { access, lstat, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";
import { checkConsumerTypes } from "../shared/consumer-types.mjs";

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
    const toggleButtonKey = "button/toggle";
    const familyMembers = {
      accordion: ["accordion", multipleAccordionKey],
      button: ["button", toggleButtonKey],
      checkbox: ["checkbox"],
      input: ["input", "input/number", "input/text"],
      modal: ["modal"],
      "radio-group": ["radio-group"],
      select: ["select"],
      sidebar: ["sidebar"],
      tabs: ["tabs"],
    };
    const familyAggregateKeys = Object.keys(familyMembers);
    const constructionKeys = Object.values(familyMembers).flat();
    const constructionTargets = constructionKeys.map((key) => `families/${key}/api/index`);
    const definitionTargets = constructionKeys.map((key) => `families/${key}/api/recipe.definition`);
    const variantModelNames = {
      [multipleAccordionKey]: "multiple-accordion",
      [toggleButtonKey]: "toggle-button",
      "input/number": "number-input",
      "input/text": "text-input",
    };
    const modelTargets = Object.fromEntries(constructionKeys.map((key) => [key, `families/${key}/runtime/${variantModelNames[key] ?? key}.model`]));
    const selectStateModule = "families/select/runtime/internal/select-state";
    const familyAggregateTargets = familyAggregateKeys.map((key) => `families/${key}/api/family.api`);
    const capabilityContractKeys = {
      activation: "activation",
      checking: "checking",
      inputting: "inputting",
      opening: "opening",
      "opening/exclusive": "exclusive-opening",
      progress: "progress",
    };
    const capabilities = Object.keys(capabilityContractKeys);
    const capabilityTargets = capabilities.map((key) => `capabilities/${key}/api/index`);
    const openingRuntime = "capabilities/opening/runtime/openable";
    const exclusiveOpeningRuntime = "capabilities/opening/exclusive/runtime/exclusive-openable-group";
    const publicEntries = {
      ".": "index",
      "./capabilities": "capabilities/index",
      "./capabilities/*": "capabilities/*/api/index",
      "./definitions": "families/definitions/index",
      "./definitions/*": "families/*/api/recipe.definition",
      "./families": "families/index",
      "./families/*": "families/*/api/family.api",
      "./*": "families/*/api/index",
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
      ".", "./capabilities", "./definitions", "./families",
      ...constructionKeys.map((key) => `./${key}`),
      ...constructionKeys.map((key) => `./definitions/${key}`),
      ...familyAggregateKeys.map((key) => `./families/${key}`),
      ...capabilities.map((name) => `./capabilities/${name}`),
    ].sort();
    const installedOutputs = await readdir(join(installed, "dist"), { recursive: true, withFileTypes: true });
    const installedTargets = new Set(installedOutputs.filter((entry) => entry.isFile()).map((entry) =>
      `./${relative(installed, join(entry.parentPath, entry.name)).split(sep).join("/")}`));

    assert.equal(expectedRoutes.length, 45);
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
      ...definitionTargets,
      ...familyAggregateTargets,
      ...capabilityTargets,
    ];
    const retiredEntryTargets = [
      ...constructionKeys.map((key) => `families/api/${key}/component.api`),
      ...constructionKeys.map((key) => `families/api/${key}/recipe.definition`),
      ...familyAggregateKeys.map((key) => `families/api/${key}/family.api`),
      "families/api/definitions/index",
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
    await assert.rejects(lstat(join(source, "capabilities/exclusive-opening")), { code: "ENOENT" });
    for (const target of [...retiredEntryTargets, ...retiredInputRuntimePaths, ...retiredProjectionTargets, ...retiredMemberTargets]) {
      await assert.rejects(lstat(join(source, `${target}.ts`)), { code: "ENOENT" });
    }

    for (const target of publicTargets) {
      const authored = await lstat(join(source, `${target}.ts`));

      assert.equal(authored.isFile(), true, `${target}.ts`);
    }

    const privateModulePaths = [
      ...Object.entries(capabilityContractKeys).map(([key, name]) => `capabilities/${key}/contracts/${name}-api.contract`),
      ...familyAggregateKeys.map((name) => `families/${name}/contracts/${name}-api.contract`),
      "families/accordion/multiple/contracts/multiple-accordion-api.contract",
      "families/button/toggle/contracts/toggle-button-api.contract",
      exclusiveOpeningRuntime,
      "capabilities/activation/runtime/activatable",
      "capabilities/checking/runtime/checkable",
      "capabilities/inputting/constants/inputtable-result-statuses.constant",
      "capabilities/inputting/contracts/inputtable.contract",
      "capabilities/inputting/runtime/inputtable",
      "capabilities/inputting/runtime/internal/confirmed-value",
      "capabilities/inputting/types/inputtable-options.type",
      "capabilities/inputting/types/inputtable-result-status.type",
      "capabilities/inputting/types/inputtable-result.type",
      "capabilities/inputting/types/inputtable-value-change.type",
      "capabilities/inputting/types/inputtable-value.type",
      "capabilities/inputting/types/internal/confirmed-value-result.type",
      "capabilities/inputting/types/internal/inputtable-denial.type",
      openingRuntime,
      "capabilities/progress/runtime/progressible",
      "capabilities/shared/runtime/capability-lifetime",
      "families/accordion/contracts/internal/accordion-surface.contract",
      "families/accordion/multiple/contracts/internal/multiple-accordion-surface.contract",
      "families/button/shared/contracts/internal/button-availability.contract",
      "families/button/contracts/internal/button-surface.contract",
      "families/button/toggle/contracts/internal/toggle-button-surface.contract",
      "families/button/shared/runtime/button-availability",
      "families/button/shared/types/button-disabled-change.type",
      "families/input/contracts/input-instance.contract",
      "families/input/number/contracts/number-input-api.contract",
      "families/input/text/contracts/text-input-api.contract",
      "families/input/number/contracts/internal/number-input-surface.contract",
      "families/input/text/contracts/internal/text-input-surface.contract",
      "families/input/types/input-options.type",
      "families/radio-group/contracts/internal/radio-group-surface.contract",
      "families/select/contracts/internal/select-surface.contract",
      "families/tabs/contracts/internal/tabs-surface.contract",
      ...Object.values(modelTargets),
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
        "capabilities/progressible", "families/api", "families/switch",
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
      import { Component, Scope } from "@luscious-garden/protea-core";
      const components = await import("@luscious-garden/protea-components");
      function assertDirectModel(instance, definition, property) {
        assert.equal(instance.definition, definition);
        assert.equal(Object.getPrototypeOf(instance), definition.model.prototype);
        assert.equal(Object.isSealed(instance), true);
        assert.equal(Object.hasOwn(instance, property), false);
        const descriptor = Object.getOwnPropertyDescriptor(definition.model.prototype, property);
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
        "Accordion", "Activation", "Button", "Checkbox", "Checking", "ExclusiveOpening", "Input", "Inputting", "Modal", "MultipleAccordion",
        "NumberInput", "Opening", "Progress", "RadioGroup", "Select", "Sidebar", "Tabs", "TextInput", "ToggleButton",
        "activatableResultStatuses", "capabilityRejectionReasons",
        "checkableResultStatuses", "exclusiveOpenableGroupResultStatuses", "inputtableResultStatuses", "openableResultStatuses",
        "progressibleResultStatuses", "radioGroupResultStatuses", "selectResultStatuses", "tabsResultStatuses",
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
        "Accordion", "Button", "Checkbox", "Input", "Modal", "MultipleAccordion", "NumberInput", "RadioGroup", "Select",
        "Sidebar", "Tabs", "TextInput", "ToggleButton", "radioGroupResultStatuses", "selectResultStatuses", "tabsResultStatuses",
      ]);
      for (const [name, value] of Object.entries(families)) {
        assert.equal(value, components[name]);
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

      const definitions = await import("@luscious-garden/protea-components/definitions");
      const expectedDefinitions = {
        AccordionDefinition: families.Accordion.definition,
        ButtonDefinition: families.Button.definition,
        CheckboxDefinition: families.Checkbox.definition,
        InputDefinition: families.Input.definition,
        ModalDefinition: families.Modal.definition,
        MultipleAccordionDefinition: families.MultipleAccordion.definition,
        NumberInputDefinition: families.NumberInput.definition,
        RadioGroupDefinition: families.RadioGroup.definition,
        SelectDefinition: families.Select.definition,
        SidebarDefinition: families.Sidebar.definition,
        TabsDefinition: families.Tabs.definition,
        TextInputDefinition: families.TextInput.definition,
        ToggleButtonDefinition: families.ToggleButton.definition,
      };
      assert.deepEqual(Object.keys(definitions).sort(), Object.keys(expectedDefinitions).sort());
      for (const [name, value] of Object.entries(expectedDefinitions)) {
        assert.equal(definitions[name], value);
      }

      const capabilities = await import("@luscious-garden/protea-components/capabilities");
      assert.deepEqual(Object.keys(capabilities).sort(), [
        "Activation", "Checking", "ExclusiveOpening", "Inputting", "Opening", "Progress", "activatableResultStatuses",
        "capabilityRejectionReasons", "checkableResultStatuses", "exclusiveOpenableGroupResultStatuses",
        "inputtableResultStatuses", "openableResultStatuses", "progressibleResultStatuses",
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
        ["inputting", ["Inputting", "inputtableResultStatuses"]],
        ["opening", ["Opening", "openableResultStatuses"]],
        ["progress", ["Progress", "progressibleResultStatuses"]],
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
      const progress = capabilityEntries.progress.Progress.create(capabilityScope, { total: 2 });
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
      assert.deepEqual(progress.report(2), { status: "changed" });
      assert.equal(progress.value, 2);
      assert.equal(editable.value, 50);
      assert.deepEqual(editable.requestValue(75), { status: "changed" });
      assert.deepEqual(editable.requestValue(75), { status: "unchanged" });
      assert.deepEqual(editable.requestValue(120), { status: "rejected", reason: "denied" });
      capabilityScope.dispose();
      assert.deepEqual(activation.activate(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(opening.close(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(checking.requestChecked(false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(group.requestOpen("details", false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(progress.report(1), { status: "rejected", reason: "disposed" });
      assert.deepEqual(editable.requestValue(25), { status: "rejected", reason: "disposed" });
      assert.equal(editable.value, 75);

      const volumeDefinition = Component.define({
        identity: { namespace: "examples", name: "volume" },
        model: class {
          #editable;
          unit = "%";
          constructor(scope) {
            this.#editable = capabilityEntries.inputting.Inputting.create(scope, volumeOptions);
            this.requestValue = this.#editable.requestValue.bind(this.#editable);
            this.subscribeValueChange = this.#editable.subscribeValueChange.bind(this.#editable);
          }
          get value() { return this.#editable.value; }
        },
      });
      const volume = Component.create(volumeDefinition);
      const secondVolume = Component.create(volumeDefinition);
      assertDirectModel(volume, volumeDefinition, "value");
      assertDirectModel(secondVolume, volumeDefinition, "value");
      const volumeChanges = [];
      const releaseVolume = volume.subscribeValueChange((change) => {
        assert.equal(volume.value, change.current);
        assert.equal(Object.isFrozen(change), true);
        volumeChanges.push(change);
      });
      assert.equal(volume.definition, volumeDefinition);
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
      const explicit = Component.create(components.Button.definition, { initialDisabled: true });
      assert.equal(button.definition, components.Button.definition);
      assert.equal(explicit.definition, button.definition);
      assert.deepEqual(button.definition.identity, { namespace: "protea", name: "button" });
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
        const definitions = await import("@luscious-garden/protea-components/definitions/" + family);
        const definitionName = name + "Definition";
        assert.deepEqual(Object.keys(entry), [name]);
        assert.deepEqual(Object.keys(definitions), [definitionName]);

        const api = entry[name];
        const definition = definitions[definitionName];
        assert.equal(api, components[name]);
        assert.equal(definition, api.definition);
        assert.equal(Object.isFrozen(api), true);
        assert.equal(Object.isFrozen(definition), true);
        assert.equal(Object.isFrozen(definition.identity), true);
        assert.deepEqual(definition.identity, { namespace: "protea", name: family });

        const options = name === "Button" ? { initialDisabled: true } : { control: "internal" };
        const convenient = api.create(options);
        const direct = Component.create(definition, options);
        assert.notEqual(convenient, direct);
        assert.equal(convenient.definition, definition);
        assert.equal(direct.definition, definition);
        const property = name === "Button" ? "isDisabled" : name === "Checkbox" ? "isChecked" : "isOpen";
        assertDirectModel(convenient, definition, property);
        assertDirectModel(direct, definition, property);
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

      const toggleEntry = await import("@luscious-garden/protea-components/button/toggle");
      const toggleDefinitions = await import("@luscious-garden/protea-components/definitions/button/toggle");
      assert.deepEqual(Object.keys(toggleEntry), ["ToggleButton"]);
      assert.deepEqual(Object.keys(toggleDefinitions), ["ToggleButtonDefinition"]);
      assert.equal(toggleEntry.ToggleButton, components.ToggleButton);
      const toggleDefinition = toggleDefinitions.ToggleButtonDefinition;
      assert.equal(toggleDefinition, definitions.ToggleButtonDefinition);
      assert.equal(toggleDefinition, toggleEntry.ToggleButton.definition);
      assert.deepEqual(toggleDefinition.identity, { namespace: "protea", name: "toggle-button" });

      const convenientToggle = toggleEntry.ToggleButton.create({ initialPressed: true, initialDisabled: true });
      const directToggle = Component.create(toggleDefinition);
      assert.notEqual(convenientToggle, directToggle);
      assert.equal(convenientToggle.definition, toggleDefinition);
      assert.equal(directToggle.definition, toggleDefinition);
      assertDirectModel(convenientToggle, toggleDefinition, "isPressed");
      assertDirectModel(directToggle, toggleDefinition, "isPressed");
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
      const selectDefinitions = await import("@luscious-garden/protea-components/definitions/select");
      assert.deepEqual(Object.keys(selectEntry), ["Select", "selectResultStatuses"]);
      assert.deepEqual(Object.keys(selectDefinitions), ["SelectDefinition"]);
      assert.equal(selectEntry.Select, components.Select);
      assert.equal(selectEntry.selectResultStatuses, components.selectResultStatuses);
      assert.deepEqual(selectEntry.selectResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.equal(selectDefinitions.SelectDefinition, components.Select.definition);
      assert.equal(Object.isFrozen(selectDefinitions.SelectDefinition), true);
      assert.deepEqual(selectDefinitions.SelectDefinition.identity, { namespace: "protea", name: "select" });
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
      const convenientSelect = selectEntry.Select.create({ options: selectOptions, authority: selectionAuthority("system") });
      const directSelect = Component.create(selectDefinitions.SelectDefinition, { options: selectOptions, authority: selectionAuthority("light") });
      assert.equal(convenientSelect.definition, selectDefinitions.SelectDefinition);
      assert.equal(directSelect.definition, convenientSelect.definition);
      assertDirectModel(convenientSelect, selectDefinitions.SelectDefinition, "selectedValue");
      assertDirectModel(directSelect, selectDefinitions.SelectDefinition, "selectedValue");
      assert.notEqual(convenientSelect, directSelect);
      assert.deepEqual(convenientSelect.requestSelection("dark"), { status: "changed" });
      assert.equal(directSelect.selectedValue, "light");
      convenientSelect.dispose();
      assert.deepEqual(convenientSelect.requestSelection("light"), { status: "rejected", reason: "disposed" });
      assert.equal(directSelect.lifecycle, "active");
      assert.deepEqual(directSelect.requestSelection("system"), { status: "changed" });
      directSelect.dispose();

      const tabsEntry = await import("@luscious-garden/protea-components/tabs");
      const tabsDefinitions = await import("@luscious-garden/protea-components/definitions/tabs");
      assert.deepEqual(Object.keys(tabsEntry), ["Tabs", "tabsResultStatuses"]);
      assert.deepEqual(Object.keys(tabsDefinitions), ["TabsDefinition"]);
      assert.equal(tabsEntry.Tabs, components.Tabs);
      assert.equal(tabsEntry.tabsResultStatuses, components.tabsResultStatuses);
      assert.deepEqual(tabsEntry.tabsResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      const tabsDefinition = tabsDefinitions.TabsDefinition;
      assert.equal(tabsDefinition, tabsEntry.Tabs.definition);
      assert.equal(Object.isFrozen(tabsDefinition), true);
      assert.equal(Object.isFrozen(tabsDefinition.identity), true);
      assert.deepEqual(tabsDefinition.identity, { namespace: "protea", name: "tabs" });
      const tabsOptions = {
        tabs: [{ key: "preview", panelKey: "note-preview" }, { key: "history", panelKey: "note-history" }],
        initialTabKey: "preview",
      };
      const convenientTabs = tabsEntry.Tabs.create(tabsOptions);
      const directTabs = Component.create(tabsDefinition, tabsOptions);
      assert.equal(convenientTabs.definition, tabsDefinition);
      assert.equal(directTabs.definition, tabsDefinition);
      assertDirectModel(convenientTabs, tabsDefinition, "activeTab");
      assertDirectModel(directTabs, tabsDefinition, "activeTab");
      assert.notEqual(directTabs, convenientTabs);
      assert.deepEqual(convenientTabs.requestSelection("history"), { status: "changed" });
      assert.equal(convenientTabs.activeTab.panelKey, "note-history");
      assert.equal(directTabs.activeTab.panelKey, "note-preview");
      convenientTabs.dispose();
      assert.equal(directTabs.lifecycle, "active");
      directTabs.dispose();

      const accordionEntry = await import("@luscious-garden/protea-components/accordion");
      const accordionDefinitions = await import("@luscious-garden/protea-components/definitions/accordion");
      assert.deepEqual(Object.keys(accordionEntry), ["Accordion"]);
      assert.deepEqual(Object.keys(accordionDefinitions), ["AccordionDefinition"]);
      const accordionDefinition = accordionDefinitions.AccordionDefinition;
      const accordion = accordionEntry.Accordion;
      assert.equal(accordion, components.Accordion);
      assert.equal(accordion, families.Accordion);
      assert.deepEqual(Object.keys(accordion).sort(), ["create", "definition"]);
      assert.equal(accordionDefinition, accordion.definition);
      assert.equal(Object.isFrozen(accordionDefinition), true);
      assert.equal(Object.isFrozen(accordionDefinition.identity), true);
      assert.deepEqual(accordionDefinition.identity, { namespace: "protea", name: "accordion" });
      const accordionOptions = { sectionKeys: ["first", "second"] };
      const convenientAccordion = accordion.create(accordionOptions);
      const directAccordion = Component.create(accordionDefinition, { ...accordionOptions, initialOpenKey: "first" });
      assert.equal(convenientAccordion.openKey, null);
      assert.equal(directAccordion.openKey, "first");
      assert.equal(convenientAccordion.definition, directAccordion.definition);
      assertDirectModel(convenientAccordion, accordionDefinition, "openKey");
      assertDirectModel(directAccordion, accordionDefinition, "openKey");
      convenientAccordion.dispose();
      assert.equal(directAccordion.lifecycle, "active");
      directAccordion.dispose();

      const multipleEntry = await import("@luscious-garden/protea-components/accordion/multiple");
      const multipleDefinitions = await import("@luscious-garden/protea-components/definitions/accordion/multiple");
      const multiple = multipleEntry.MultipleAccordion;
      assert.deepEqual(Object.keys(multipleEntry), ["MultipleAccordion"]);
      assert.deepEqual(Object.keys(multipleDefinitions), ["MultipleAccordionDefinition"]);
      assert.equal(multiple, components.MultipleAccordion);
      assert.equal(multiple, families.MultipleAccordion);
      assert.deepEqual(Object.keys(multiple).sort(), ["create", "definition"]);
      assert.equal(multiple.definition, multipleDefinitions.MultipleAccordionDefinition);
      assert.notEqual(multiple.definition, accordionDefinition);
      assert.equal(Object.isFrozen(multiple), true);
      assert.equal(Object.isFrozen(multiple.definition), true);
      assert.equal(Object.isFrozen(multiple.definition.identity), true);
      assert.deepEqual(multiple.definition.identity, { namespace: "protea", name: "multiple-accordion" });

      const convenientMultiple = multiple.create(accordionOptions);
      const directMultiple = Component.create(multiple.definition, { ...accordionOptions, initialOpenKeys: ["second", "first"] });
      assert.equal(convenientMultiple.definition, multipleDefinitions.MultipleAccordionDefinition);
      assert.equal(directMultiple.definition, convenientMultiple.definition);
      assertDirectModel(convenientMultiple, multiple.definition, "openKeys");
      assertDirectModel(directMultiple, multiple.definition, "openKeys");
      assert.deepEqual(convenientMultiple.openKeys, []);
      assert.deepEqual(directMultiple.openKeys, ["first", "second"]);
      convenientMultiple.dispose();
      directMultiple.dispose();

      const inputFamily = await import("@luscious-garden/protea-components/families/input");
      assert.deepEqual(Object.keys(inputFamily), ["Input", "NumberInput", "TextInput"]);

      const inputEntry = await import("@luscious-garden/protea-components/input");
      const inputDefinitions = await import("@luscious-garden/protea-components/definitions/input");
      assert.deepEqual(Object.keys(inputEntry), ["Input"]);
      assert.deepEqual(Object.keys(inputDefinitions), ["InputDefinition"]);
      const { Input } = inputEntry;
      const { InputDefinition } = inputDefinitions;
      assert.equal(Input, components.Input);
      assert.equal(Input, families.Input);
      assert.equal(Input, inputFamily.Input);
      assert.equal(InputDefinition, definitions.InputDefinition);
      assert.equal(InputDefinition, Input.definition);
      assert.deepEqual(Object.keys(Input).sort(), ["create", "definition"]);
      assert.deepEqual(InputDefinition.identity, { namespace: "protea", name: "input" });
      assert.equal(Object.isFrozen(InputDefinition), true);
      assert.equal(Object.isFrozen(InputDefinition.identity), true);

      const genericVolume = Input.create(volumeOptions);
      const directVolume = Component.create(InputDefinition, { ...volumeOptions, initialValue: 25 });
      const genericText = Input.create({ initialValue: "start", accepts: (value) => typeof value === "string" });
      assert.equal(genericVolume.definition, InputDefinition);
      assert.equal(directVolume.definition, InputDefinition);
      assert.equal(genericText.definition, InputDefinition);
      assertDirectModel(genericVolume, InputDefinition, "value");
      assertDirectModel(directVolume, InputDefinition, "value");
      assertDirectModel(genericText, InputDefinition, "value");
      assert.equal(Object.isSealed(genericVolume), true);
      assert.deepEqual(Object.keys(genericVolume).sort(), [
        "definition", "dispose", "lifecycle", "requestValue", "subscribeValueChange",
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
      const textInputDefinitions = await import("@luscious-garden/protea-components/definitions/input/text");
      assert.deepEqual(Object.keys(textInputEntry), ["TextInput"]);
      assert.deepEqual(Object.keys(textInputDefinitions), ["TextInputDefinition"]);
      const { TextInput } = textInputEntry;
      const { TextInputDefinition } = textInputDefinitions;
      assert.equal(TextInput, families.TextInput);
      assert.equal(TextInput, components.TextInput);
      assert.equal(TextInput, inputFamily.TextInput);
      assert.equal(TextInputDefinition, definitions.TextInputDefinition);
      assert.equal(TextInputDefinition, TextInput.definition);
      assert.deepEqual(TextInputDefinition.identity, { namespace: "protea", name: "text-input" });

      const title = inputFamily.TextInput.create();
      const body = Component.create(TextInputDefinition, { initialValue: "Body" });
      assert.equal(title.definition, TextInputDefinition);
      assert.equal(body.definition, TextInputDefinition);
      assertDirectModel(title, TextInputDefinition, "value");
      assertDirectModel(body, TextInputDefinition, "value");
      assert.equal(title.value, "");
      assert.equal(body.value, "Body");
      assert.deepEqual(title.requestValue("Title"), { status: "changed" });
      assert.equal(title.value, "Title");
      assert.equal(body.value, "Body");
      title.dispose();
      assert.equal(body.lifecycle, "active");
      body.dispose();

      const numberInputEntry = await import("@luscious-garden/protea-components/input/number");
      const numberInputDefinitions = await import("@luscious-garden/protea-components/definitions/input/number");
      assert.deepEqual(Object.keys(numberInputEntry), ["NumberInput"]);
      assert.deepEqual(Object.keys(numberInputDefinitions), ["NumberInputDefinition"]);
      const { NumberInput } = numberInputEntry;
      const { NumberInputDefinition } = numberInputDefinitions;
      assert.equal(NumberInput, families.NumberInput);
      assert.equal(NumberInput, inputFamily.NumberInput);
      assert.equal(NumberInputDefinition, definitions.NumberInputDefinition);
      assert.equal(NumberInputDefinition, NumberInput.definition);
      assert.deepEqual(NumberInputDefinition.identity, { namespace: "protea", name: "number-input" });

      const numeric = inputFamily.NumberInput.create({ initialValue: -0 });
      const directNumber = Component.create(NumberInputDefinition, { initialValue: -7 });
      assert.equal(numeric.definition, NumberInputDefinition);
      assert.equal(directNumber.definition, NumberInputDefinition);
      assertDirectModel(numeric, NumberInputDefinition, "value");
      assertDirectModel(directNumber, NumberInputDefinition, "value");
      assert.equal(numeric.value, 0);
      assert.deepEqual(numeric.requestValue(12), { status: "changed" });
      assert.equal(directNumber.value, -7);
      numeric.dispose();
      assert.equal(directNumber.lifecycle, "active");
      directNumber.dispose();

      const radioGroupEntry = await import("@luscious-garden/protea-components/radio-group");
      const radioGroupDefinitions = await import("@luscious-garden/protea-components/definitions/radio-group");
      assert.deepEqual(Object.keys(radioGroupEntry), ["RadioGroup", "radioGroupResultStatuses"]);
      assert.deepEqual(Object.keys(radioGroupDefinitions), ["RadioGroupDefinition"]);
      assert.equal(radioGroupEntry.RadioGroup, families.RadioGroup);
      assert.equal(radioGroupEntry.radioGroupResultStatuses, families.radioGroupResultStatuses);
      assert.deepEqual(radioGroupEntry.radioGroupResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.equal(radioGroupDefinitions.RadioGroupDefinition, definitions.RadioGroupDefinition);
      assert.deepEqual(definitions.RadioGroupDefinition.identity, { namespace: "protea", name: "radio-group" });
      const radios = radioGroupEntry.RadioGroup.create({ choices: [{ key: "first" }] });
      assertDirectModel(radios, definitions.RadioGroupDefinition, "selectedKey");
      radios.dispose();

      for (const suffix of [
        "api", "capabilities/openable", "capabilities/exclusive-opening",
        "families/switch", "switch", "definitions/switch", "capabilities/checkable", "shared", "package.json",
        "dist/index.js",
        "dist/api/button.api.js", "dist/api/checking.api.js", "dist/api/modal.api.js", "dist/api/sidebar.api.js", "dist/api/switch.api.js",
        "dist/shared/runtime/observation-listeners.js",
        "families/index", "families/definitions", "families/button/toggle", "definitions/index", "definitions/unknown", "definitions/accordion/unknown",
        "definitions/accordion/accordion", "dist/api/families/index.js", "dist/api/definitions/index.js",
        "dist/api/definitions/accordion/multiple.definition.js",
        "definitions/multiple-accordion", "accordion/exclusive", "accordion/unknown", "accordion/definitions",
        "instances/button", "button/runtime", "toggle-button", "definitions/toggle-button",
        "text-field", "number-field", "definitions/text-field", "definitions/number-field",
        "text-input", "number-input", "input/unknown",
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
        ...${JSON.stringify([...publicTargets, ...retiredCapabilityTargets, ...retiredEntryTargets, ...retiredMemberTargets]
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

      const [specifier, expected, excluded] = process.argv.slice(1);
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
    `;

    const exclusiveRecipe = "families/accordion/api/recipe.definition";
    const multipleRecipe = "families/accordion/multiple/api/recipe.definition";
    const exclusiveFactory = "families/accordion/api/index";
    const multipleFactory = "families/accordion/multiple/api/index";
    const buttonRecipe = "families/button/api/recipe.definition";
    const buttonFactory = "families/button/api/index";
    const buttonModel = "families/button/runtime/button.model";
    const toggleRecipe = `families/${toggleButtonKey}/api/recipe.definition`;
    const toggleFactory = `families/${toggleButtonKey}/api/index`;
    const toggleModel = "families/button/toggle/runtime/toggle-button.model";
    const inputAggregate = "families/input/api/family.api";
    const inputtingFactory = "capabilities/inputting/api/index";
    const inputtableRuntime = "capabilities/inputting/runtime/inputtable";
    const confirmedValueRuntime = "capabilities/inputting/runtime/internal/confirmed-value";
    const inputRecipe = "families/input/api/recipe.definition";
    const inputFactory = "families/input/api/index";
    const numberInputRecipe = "families/input/number/api/recipe.definition";
    const numberInputFactory = "families/input/number/api/index";
    const numberInputModel = "families/input/number/runtime/number-input.model";
    const radioGroupRecipe = "families/radio-group/api/recipe.definition";
    const radioGroupFactory = "families/radio-group/api/index";
    const radioGroupModel = "families/radio-group/runtime/radio-group.model";
    const textInputRecipe = "families/input/text/api/recipe.definition";
    const textInputFactory = "families/input/text/api/index";
    const textInputModel = "families/input/text/runtime/text-input.model";
    const inputModel = "families/input/runtime/input.model";
    const numberInputModules = [numberInputRecipe, numberInputModel, confirmedValueRuntime];
    const textInputModules = [textInputRecipe, textInputModel, confirmedValueRuntime];
    const genericInputModules = [
      inputRecipe, inputtingFactory, inputtableRuntime, confirmedValueRuntime, inputModel,
    ];
    const inputModules = [...new Set([
      inputAggregate,
      inputFactory,
      numberInputFactory,
      textInputFactory,
      ...genericInputModules,
      ...numberInputModules,
      ...textInputModules,
    ])];
    const unrelatedInputEntries = publicTargets
      .filter((target) => !inputModules.includes(target));
    const unrelatedInputtingEntries = publicTargets
      .filter((target) => target !== inputtingFactory);
    const unrelatedGenericInputEntries = publicTargets
      .filter((target) => target !== inputFactory && !genericInputModules.includes(target));
    const unrelatedNumberInputEntries = publicTargets
      .filter((target) => target !== numberInputFactory && target !== numberInputRecipe);
    const unrelatedRadioGroupEntries = publicTargets
      .filter((target) => target !== radioGroupFactory && target !== radioGroupRecipe);
    const unrelatedTextInputEntries = publicTargets
      .filter((target) => target !== textInputFactory && target !== textInputRecipe);
    const moduleUrls = (targets) => targets.map((target) => pathToFileURL(join(installedDist, `${target}.js`)).href);

    const focusedIsolation = new Map([
      ["capabilities/opening", [openingRuntime], [exclusiveOpeningRuntime]],
      ["capabilities/opening/exclusive", [exclusiveOpeningRuntime], [openingRuntime]],
      ["capabilities/inputting", [inputtableRuntime, confirmedValueRuntime], [
        ...unrelatedInputtingEntries, numberInputModel, textInputModel, inputModel,
      ]],
      ["accordion", [exclusiveRecipe], [multipleRecipe, multipleFactory]],
      [multipleAccordionKey, [multipleRecipe], [exclusiveRecipe, exclusiveFactory]],
      ["definitions/accordion", [exclusiveRecipe], [exclusiveFactory, multipleRecipe, multipleFactory]],
      [`definitions/${multipleAccordionKey}`, [multipleRecipe], [multipleFactory, exclusiveRecipe, exclusiveFactory]],
      ["button", [buttonFactory, buttonRecipe, buttonModel], [toggleFactory, toggleRecipe, toggleModel, "families/index"]],
      [toggleButtonKey, [toggleFactory, toggleRecipe, toggleModel], [buttonFactory, buttonRecipe, buttonModel, "families/index"]],
      [`definitions/${toggleButtonKey}`, [toggleRecipe, toggleModel], [toggleFactory, buttonFactory, buttonRecipe, buttonModel]],
      ["families/input", inputModules, unrelatedInputEntries],
      ["input", [inputFactory, ...genericInputModules], [...unrelatedGenericInputEntries, numberInputModel, textInputModel]],
      ["definitions/input", genericInputModules, [
        inputFactory, ...unrelatedGenericInputEntries, numberInputModel, textInputModel,
      ]],
      ["input/number", [numberInputFactory, ...numberInputModules], [
        ...unrelatedNumberInputEntries, textInputModel, inputtableRuntime, inputModel,
      ]],
      ["definitions/input/number", numberInputModules, [
        numberInputFactory, ...unrelatedNumberInputEntries, textInputModel, inputtableRuntime, inputModel,
      ]],
      ["radio-group", [radioGroupFactory, radioGroupRecipe, radioGroupModel], unrelatedRadioGroupEntries],
      ["definitions/radio-group", [radioGroupRecipe, radioGroupModel], [radioGroupFactory, ...unrelatedRadioGroupEntries]],
      ["input/text", [textInputFactory, ...textInputModules], [
        ...unrelatedTextInputEntries, numberInputModel, inputtableRuntime, inputModel,
      ]],
      ["definitions/input/text", textInputModules, [
        textInputFactory, ...unrelatedTextInputEntries, numberInputModel, inputtableRuntime, inputModel,
      ]],
      ["definitions", definitionTargets, [...constructionTargets, ...familyAggregateTargets]],
    ].map(([leaf, expected, excluded]) => [leaf, { expected, excluded }]));

    const multiMemberAggregates = familyAggregateKeys
      .filter((key) => familyMembers[key].length > 1)
      .map((key) => `families/${key}/api/family.api`);
    const singletonAggregates = familyAggregateTargets.filter((target) => !multiMemberAggregates.includes(target));
    const allModels = [...Object.values(modelTargets), selectStateModule];
    const modelModules = (key) => key === "select" ? [modelTargets[key], selectStateModule] : [modelTargets[key]];
    const allDefinitionModules = [...definitionTargets, ...allModels];
    const familyBoundary = [
      ...constructionTargets, ...allDefinitionModules, ...familyAggregateTargets,
      "families/index", "families/definitions/index", "index", "capabilities/index",
    ];
    const allFamilyMembers = [...constructionTargets, ...allDefinitionModules, ...multiMemberAggregates];
    const groupExcluded = ["families/definitions/index", ...singletonAggregates];
    const routeIsolation = [
      [".", ["index", "families/index", "capabilities/index", ...allFamilyMembers, ...capabilityTargets], groupExcluded],
      ["families", ["families/index", ...allFamilyMembers], ["index", "capabilities/index", ...groupExcluded]],
      ["capabilities", ["capabilities/index", ...capabilityTargets], familyBoundary.filter((target) => target !== "capabilities/index")],
      ["definitions", ["families/definitions/index", ...allDefinitionModules], familyBoundary.filter((target) =>
        target !== "families/definitions/index" && !allDefinitionModules.includes(target))],
    ];

    for (const key of constructionKeys) {
      const factory = `families/${key}/api/index`;
      const recipe = `families/${key}/api/recipe.definition`;
      const models = modelModules(key);

      const construction = [factory, recipe, ...models];
      const definition = [recipe, ...models];
      routeIsolation.push([key, construction, familyBoundary.filter((target) => !construction.includes(target))]);
      routeIsolation.push([`definitions/${key}`, definition, familyBoundary.filter((target) => !definition.includes(target))]);
    }

    for (const [key, members] of Object.entries(familyMembers)) {
      const expected = [
        `families/${key}/api/family.api`,
        ...members.flatMap((member) => [`families/${member}/api/index`, `families/${member}/api/recipe.definition`, ...modelModules(member)]),
      ];

      routeIsolation.push([`families/${key}`, expected, familyBoundary.filter((target) => !expected.includes(target))]);
    }

    for (const key of capabilities) {
      const entry = `capabilities/${key}/api/index`;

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
      ], consumer);

      assert.equal(isolation.status, 0, `${leaf}\n${isolation.stdout}\n${isolation.stderr}`);
    }

    await checkConsumerTypes(consumer, {
      "capability-consumer.ts": await readFile(new URL("./capability-consumer.test.ts", import.meta.url), "utf8"),
      "family-consumer.ts": await readFile(new URL("./family-consumer.test.ts", import.meta.url), "utf8"),
    });
  });
});

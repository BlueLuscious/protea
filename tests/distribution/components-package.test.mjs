import assert from "node:assert/strict";
import { access, lstat, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";
import { checkConsumerTypes } from "../shared/consumer-types.mjs";

test("packed Components borrows the installed Core and exposes only the implemented values", async () => {
  await withComponentsConsumer("protea-components-consumer-test", async ({ packageRoot, consumer, installed, installedCore }) => {
    const entries = (await readdir(installed)).sort();

    assert.deepEqual(entries, ["LICENSE", "README.md", "dist", "package.json"]);
    await assert.rejects(access(join(installed, "src")), { code: "ENOENT" });
    assert.deepEqual((await readdir(join(installed, "dist"))).sort(), ["api", "capabilities", "families", "index.d.ts", "index.js", "shared"]);

    const manifest = JSON.parse(await readFile(join(installed, "package.json"), "utf8"));
    const coreManifest = JSON.parse(await readFile(join(installedCore, "package.json"), "utf8"));

    assert.equal(manifest.name, "@luscious-garden/protea-components");
    assert.equal(manifest.version, "0.0.0");
    assert.equal(manifest.type, "module");
    assert.equal(manifest.private, true);

    const publicEntries = {
      ".": "index",
      "./capabilities": "api/capabilities/index",
      "./capabilities/*": "api/capabilities/*.api",
      "./definitions": "api/definitions/index",
      "./definitions/*": "api/definitions/*.definition",
      "./families": "api/families/index",
      "./*": "families/*/api/*.api",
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

      if (!entry.includes("*")) {
        await access(join(installed, conditions.types));
        await access(join(installed, conditions.import));
      }
    }

    const familiesRoot = join(packageRoot, "src", "families");
    const families = await readdir(familiesRoot, { withFileTypes: true });

    assert.ok(families.length > 0);

    for (const family of families.sort((left, right) => left.name.localeCompare(right.name))) {
      assert.equal(family.isSymbolicLink(), false);
      assert.equal(family.isDirectory(), true);
      assert.match(family.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);

      const definitionDirectory = await lstat(join(familiesRoot, family.name, "definitions"));

      assert.equal(definitionDirectory.isSymbolicLink(), false);
      assert.equal(definitionDirectory.isDirectory(), true);

      const definitionNames = family.name === "accordion" ? ["accordion", "multiple-accordion"] : [family.name];
      const targets = [
        `families/${family.name}/api/${family.name}.api`,
        ...definitionNames.map((name) => `families/${family.name}/definitions/${name}.definition`),
      ];
      for (const target of targets) {
        const source = await lstat(join(packageRoot, "src", `${target}.ts`));

        assert.equal(source.isSymbolicLink(), false);
        assert.equal(source.isFile(), true);

        await access(join(installed, "dist", `${target}.js`));
        await access(join(installed, "dist", `${target}.d.ts`));
      }

      const familyOutput = join(installed, "dist", "families", family.name);
      const apiEntries = await readdir(join(familyOutput, "api"), { withFileTypes: true });
      const definitions = await readdir(join(familyOutput, "definitions"), { withFileTypes: true });

      assert.deepEqual(apiEntries.map((entry) => entry.name).sort(), [`${family.name}.api.d.ts`, `${family.name}.api.js`]);
      assert.deepEqual(definitions.map((entry) => entry.name).sort(), definitionNames.flatMap((name) => [
        `${name}.definition.d.ts`, `${name}.definition.js`,
      ]).sort());

      for (const entry of [...apiEntries, ...definitions]) {
        assert.equal(entry.isSymbolicLink(), false);
        assert.equal(entry.isFile(), true);
      }
    }

    const emittedCapabilities = await readdir(join(installed, "dist", "api", "capabilities"), { withFileTypes: true });
    const capabilityOwners = {
      activation: "activatable",
      checking: "checkable",
      "exclusive-opening": "opening/exclusive-openable-group",
      opening: "opening/openable",
      progress: "progressible",
    };

    assert.deepEqual(emittedCapabilities.map((entry) => entry.name).sort(), [
      ...Object.keys(capabilityOwners).map((name) => `${name}.api`), "index",
    ].flatMap((name) => [`${name}.d.ts`, `${name}.js`]).sort());

    for (const entry of emittedCapabilities) {
      assert.equal(entry.isSymbolicLink(), false);
      assert.equal(entry.isFile(), true);
    }

    const privateModules = [
      ...Object.entries(capabilityOwners).flatMap(([name, owner]) => [
        `capabilities/${owner}/api/${name}.api`,
        `capabilities/${owner}/contracts/${name}-api.contract`,
      ]),
      ...families.map(({ name }) => `families/${name}/contracts/${name}-api.contract`),
      "families/accordion/contracts/accordion-family-api.contract",
      "families/accordion/contracts/multiple-accordion-api.contract",
      "capabilities/opening/exclusive-openable-group/runtime/exclusive-openable-group",
      "capabilities/opening/openable/runtime/internal/openable-surface",
      "capabilities/opening/openable/runtime/openable",
      "capabilities/shared/runtime/capability-lifetime",
      "families/accordion/contracts/internal/accordion-surface.contract",
      "families/accordion/contracts/internal/multiple-accordion-surface.contract",
      "families/accordion/runtime/multiple-accordion.model",
      "families/button/contracts/internal/button-surface.contract",
      "families/button/runtime/button.model",
      "families/modal/contracts/internal/modal-surface.contract",
      "families/select/contracts/internal/select-surface.contract",
      "families/select/runtime/select.model",
      "families/sidebar/contracts/internal/sidebar-surface.contract",
      "families/switch/contracts/internal/switch-surface.contract",
      "families/tabs/contracts/internal/tabs-surface.contract",
      "families/tabs/runtime/tabs.model",
      "shared/constants/capability-rejection-reasons.constant",
      "shared/constants/operation-result-statuses.constant",
      "shared/types/capability-rejection-reason.type",
      "shared/types/capability-unsubscribe.type",
    ];
    const retiredModels = ["accordion", "modal", "sidebar", "switch"];

    for (const root of [packageRoot, installed]) {
      const apiOutput = join(root, "dist", "api");

      assert.deepEqual((await readdir(apiOutput)).sort(), ["capabilities", "definitions", "families"]);
      assert.deepEqual((await readdir(join(apiOutput, "families"))).sort(), ["index.d.ts", "index.js"]);
      assert.deepEqual((await readdir(join(apiOutput, "definitions"))).sort(), [
        "accordion",
        ...families.flatMap(({ name }) => [`${name}.definition.d.ts`, `${name}.definition.js`]),
        "index.d.ts", "index.js",
      ].sort());
      assert.deepEqual((await readdir(join(apiOutput, "definitions", "accordion"))).sort(), [
        "multiple.definition.d.ts", "multiple.definition.js",
      ]);

      for (const target of privateModules) {
        for (const extension of ["js", "d.ts"]) {
          const artefact = await lstat(join(root, "dist", `${target}.${extension}`));

          assert.equal(artefact.isFile(), true, `${target}.${extension}`);
        }
      }

      for (const name of retiredModels) {
        for (const extension of ["js", "d.ts"]) {
          await assert.rejects(lstat(join(root, "dist", "families", name, "runtime", `${name}.model.${extension}`)), {
            code: "ENOENT",
          });
        }
      }

      for (const previousDirectory of ["exclusive-openable-group", "openable"]) {
        await assert.rejects(lstat(join(root, "dist", "capabilities", previousDirectory)), { code: "ENOENT" });
      }
    }

    assert.deepEqual(manifest.dependencies, { "@luscious-garden/protea-core": coreManifest.version });
    assert.equal(manifest.peerDependencies, undefined);
    assert.equal(manifest.optionalDependencies, undefined);

    const runtime = runNode(["--input-type=module", "--eval", `
      import assert from "node:assert/strict";
      import { createRequire } from "node:module";
      import { fileURLToPath } from "node:url";
      import { Component, Scope } from "@luscious-garden/protea-core";
      const components = await import("@luscious-garden/protea-components");
      const componentsEntry = import.meta.resolve("@luscious-garden/protea-components");
      const resolveComponentsDependency = createRequire(componentsEntry);
      assert.equal(
        resolveComponentsDependency.resolve("@luscious-garden/protea-core"),
        fileURLToPath(import.meta.resolve("@luscious-garden/protea-core")),
      );
      assert.deepEqual(Object.keys(components).sort(), [
        "Accordion", "Activation", "Button", "Checking", "ExclusiveOpening", "Modal", "Opening", "Progress",
        "Select", "Sidebar", "Switch", "Tabs", "activatableResultStatuses", "capabilityRejectionReasons",
        "checkableResultStatuses", "exclusiveOpenableGroupResultStatuses", "openableResultStatuses",
        "progressibleResultStatuses", "selectResultStatuses", "tabsResultStatuses",
      ]);
      assert.equal(typeof components.Activation.create, "function");
      assert.equal(typeof components.Checking.create, "function");
      assert.equal(typeof components.Opening.create, "function");
      assert.equal(typeof components.Progress.create, "function");
      assert.equal(typeof components.Switch.create, "function");
      assert.deepEqual(components.openableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.checkableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
      assert.deepEqual(components.exclusiveOpenableGroupResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });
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
        "Accordion", "Button", "Modal", "Select", "Sidebar", "Switch", "Tabs",
        "selectResultStatuses", "tabsResultStatuses",
      ]);
      for (const [name, value] of Object.entries(families)) {
        assert.equal(value, components[name]);
      }

      const definitions = await import("@luscious-garden/protea-components/definitions");
      const expectedDefinitions = {
        AccordionDefinition: families.Accordion.definition,
        ButtonDefinition: families.Button.definition,
        ModalDefinition: families.Modal.definition,
        MultipleAccordionDefinition: families.Accordion.multiple.definition,
        SelectDefinition: families.Select.definition,
        SidebarDefinition: families.Sidebar.definition,
        SwitchDefinition: families.Switch.definition,
        TabsDefinition: families.Tabs.definition,
      };
      assert.deepEqual(Object.keys(definitions).sort(), Object.keys(expectedDefinitions).sort());
      for (const [name, value] of Object.entries(expectedDefinitions)) {
        assert.equal(definitions[name], value);
      }

      const capabilities = await import("@luscious-garden/protea-components/capabilities");
      assert.deepEqual(Object.keys(capabilities).sort(), [
        "Activation", "Checking", "ExclusiveOpening", "Opening", "Progress", "activatableResultStatuses",
        "capabilityRejectionReasons", "checkableResultStatuses", "exclusiveOpenableGroupResultStatuses",
        "openableResultStatuses", "progressibleResultStatuses",
      ]);
      for (const name of Object.keys(capabilities)) {
        assert.equal(capabilities[name], components[name]);
        assert.equal(Object.isFrozen(capabilities[name]), true);
      }
      const capabilityEntries = {};
      for (const [name, expected] of [
        ["activation", ["Activation", "activatableResultStatuses"]],
        ["checking", ["Checking", "checkableResultStatuses"]],
        ["exclusive-opening", ["ExclusiveOpening", "exclusiveOpenableGroupResultStatuses"]],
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
      const group = capabilityEntries["exclusive-opening"].ExclusiveOpening.create(capabilityScope, { memberKeys: ["details"] });
      const progress = capabilityEntries.progress.Progress.create(capabilityScope, { total: 2 });
      assert.deepEqual(activation.activate(), { status: "activated" });
      assert.deepEqual(opening.open(), { status: "changed" });
      assert.equal(checking.isChecked, false);
      assert.deepEqual(checking.requestChecked(true), { status: "changed" });
      assert.equal(opening.isOpen, true);
      assert.deepEqual(group.requestOpen("details", true), { status: "changed" });
      assert.equal(group.openKey, "details");
      assert.deepEqual(progress.report(2), { status: "changed" });
      assert.equal(progress.value, 2);
      capabilityScope.dispose();
      assert.deepEqual(activation.activate(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(opening.close(), { status: "rejected", reason: "disposed" });
      assert.deepEqual(checking.requestChecked(false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(group.requestOpen("details", false), { status: "rejected", reason: "disposed" });
      assert.deepEqual(progress.report(1), { status: "rejected", reason: "disposed" });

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

      for (const name of ["Button", "Modal", "Sidebar", "Switch"]) {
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
        } else if (name === "Switch") {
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
      assert.equal(accordionEntry.Accordion, components.Accordion);
      assert.equal(accordionDefinition, accordionEntry.Accordion.definition);
      assert.equal(Object.isFrozen(accordionDefinition), true);
      assert.equal(Object.isFrozen(accordionDefinition.identity), true);
      assert.deepEqual(accordionDefinition.identity, { namespace: "protea", name: "accordion" });
      const accordionOptions = { sectionKeys: ["first", "second"] };
      const convenientAccordion = accordionEntry.Accordion.create(accordionOptions);
      const directAccordion = Component.create(accordionDefinition, { ...accordionOptions, initialOpenKey: "first" });
      assert.equal(convenientAccordion.openKey, null);
      assert.equal(directAccordion.openKey, "first");
      assert.equal(convenientAccordion.definition, directAccordion.definition);
      convenientAccordion.dispose();
      assert.equal(directAccordion.lifecycle, "active");
      directAccordion.dispose();

      const multipleDefinitions = await import("@luscious-garden/protea-components/definitions/accordion/multiple");
      const multiple = accordionEntry.Accordion.multiple;
      assert.deepEqual(Object.keys(multipleDefinitions), ["MultipleAccordionDefinition"]);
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
      assert.deepEqual(convenientMultiple.openKeys, []);
      assert.deepEqual(directMultiple.openKeys, ["first", "second"]);
      convenientMultiple.dispose();
      directMultiple.dispose();

      for (const suffix of [
        "api", "capabilities/openable", "families/button", "families/modal",
        "families/sidebar", "families/switch", "capabilities/checkable", "shared", "package.json", "dist/index.js",
        "dist/api/button.api.js", "dist/api/checking.api.js", "dist/api/modal.api.js", "dist/api/sidebar.api.js", "dist/api/switch.api.js",
        "dist/shared/runtime/observation-listeners.js",
        "families/index", "definitions/index", "definitions/unknown", "definitions/accordion/unknown",
        "definitions/accordion/accordion", "dist/api/families/index.js", "dist/api/definitions/index.js",
        "dist/api/definitions/accordion/multiple.definition.js",
        "definitions/multiple-accordion",
        "instances/button", "button/runtime", "unknown", "opening", "checking", "activation",
        "progress", "definitions/progress", "capabilities/progressing",
        "dist/api/capabilities/progress.api.js", "dist/capabilities/progressible/runtime/progressible.js",
        "api/button.api", "families/button/definitions/button.definition",
        "api/families/button.api", "dist/api/families/button.api.js",
        "capabilities/shared", "capabilities/index", "capabilities/index.js", "capabilities/activation.api",
        "capabilities/contracts/activation-api.contract", "capabilities/activatable/runtime/activatable",
        "api/capabilities/activation.api", "dist/api/capabilities/index.js", "dist/api/capabilities/activation.api.js",
        "families/modal/definitions/modal.definition", "families/sidebar/definitions/sidebar.definition",
        "families/switch/definitions/switch.definition", "definitions/button.definition.js",
        "dist/families/button/definitions/button.definition.js", "dist/families/modal/definitions/modal.definition.js",
        "dist/families/sidebar/definitions/sidebar.definition.js", "dist/families/switch/definitions/switch.definition.js",
        "families/select", "families/select/definitions/select.definition", "api/families/select.api",
        "dist/families/select/definitions/select.definition.js",
        "families/tabs", "families/tabs/definitions/tabs.definition", "api/families/tabs.api",
        "dist/families/tabs/definitions/tabs.definition.js",
        "exclusive-opening", "capabilities/accordion", "capabilities/exclusive-openable-group",
        "dist/api/capabilities/exclusive-opening.api.js",
        "capability-lifetime", "capabilities/capability-lifetime", "capabilities/shared/runtime/capability-lifetime",
        ...${JSON.stringify(privateModules.map((target) => `dist/${target}.js`))},
        ...${JSON.stringify(families.map(({ name }) => `dist/families/${name}/api/${name}.api.js`))},
        "dist/families/accordion/definitions/accordion.definition.js",
        "dist/families/accordion/definitions/multiple-accordion.definition.js",
      ]) {
        await assert.rejects(import("@luscious-garden/protea-components/" + suffix), { code: "ERR_MODULE_NOT_FOUND" });
      }
    `], consumer);

    assert.equal(runtime.status, 0, `${runtime.stdout}\n${runtime.stderr}`);
    assert.equal(runtime.stdout, "");
    assert.equal(runtime.stderr, "");

    await checkConsumerTypes(consumer, {
      "capability-consumer.ts": await readFile(new URL("./capability-consumer.test.ts", import.meta.url), "utf8"),
      "family-consumer.ts": await readFile(new URL("./family-consumer.test.ts", import.meta.url), "utf8"),
    });
  });
});

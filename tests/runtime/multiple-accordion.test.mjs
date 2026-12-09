import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("multiple Accordion preserves independent ordered section states through the packed API", async (context) => {
  await withComponentsConsumer("protea-multiple-accordion-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { Accordion } from "@luscious-garden/protea-components/accordion";
        import { MultipleAccordion } from "@luscious-garden/protea-components/accordion/multiple";
        import { MultipleAccordionDefinition } from "@luscious-garden/protea-components/definitions/accordion/multiple";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejection = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("shares one definition across both creation routes with independent lifetimes", () => {
      check(`
        const { create, definition } = MultipleAccordion;
        const options = { sectionKeys: ["one", "two"], initialOpenKeys: ["two"] };
        const convenient = create(options);
        const direct = Component.create(MultipleAccordionDefinition, options);
        const exclusive = Accordion.create({ sectionKeys: options.sectionKeys, initialOpenKey: "two" });

        assert.equal(definition, MultipleAccordionDefinition);
        assert.equal(convenient.definition, definition);
        assert.equal(direct.definition, definition);
        assert.notEqual(exclusive.definition, definition);
        assert.notEqual(convenient, direct);
        assert.equal("openKey" in convenient, false);
        assert.equal("openKeys" in exclusive, false);

        assert.deepEqual(convenient.requestOpen("one", true), changed);
        assert.deepEqual(convenient.openKeys, ["one", "two"]);
        assert.deepEqual(direct.openKeys, ["two"]);
        assert.equal(exclusive.openKey, "two");

        convenient.dispose();
        assert.equal(convenient.lifecycle, "disposed");
        assert.equal(direct.lifecycle, "active");
        assert.equal(exclusive.lifecycle, "active");
        assert.deepEqual(direct.requestOpen("two", false), changed);
        assert.deepEqual(direct.openKeys, []);
        direct.dispose();
        exclusive.dispose();
      `);
    });

    await context.test("captures inputs and delivers stable frozen snapshots in section order", () => {
      check(`
        const sectionKeys = ["A", "a", " B "];
        const initialOpenKeys = [" B ", "A"];
        const faq = MultipleAccordion.create({ sectionKeys, initialOpenKeys });
        const originalSections = faq.sectionKeys;
        const originalReading = faq.openKeys;
        const { requestOpen, subscribeOpenChange } = faq;

        assert.notEqual(originalSections, sectionKeys);
        assert.notEqual(originalReading, initialOpenKeys);
        assert.equal(Object.isFrozen(originalSections), true);
        assert.equal(Object.isFrozen(originalReading), true);
        assert.equal(Object.isFrozen(sectionKeys), false);
        assert.equal(Object.isFrozen(initialOpenKeys), false);
        sectionKeys.reverse();
        initialOpenKeys.length = 0;
        assert.deepEqual(originalSections, ["A", "a", " B "]);
        assert.deepEqual(originalReading, ["A", " B "]);

        const observations = [];
        const release = subscribeOpenChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(Object.isFrozen(change.previous), true);
          assert.equal(Object.isFrozen(change.current), true);
          assert.equal(change.current, faq.openKeys);
          observations.push(change);
        });
        assert.deepEqual(observations, []);
        assert.deepEqual(requestOpen("a", false), unchanged);
        assert.equal(faq.openKeys, originalReading);
        assert.deepEqual(requestOpen("a", true), changed);
        assert.deepEqual(requestOpen("A", true), unchanged);
        assert.deepEqual(requestOpen("A", false), changed);
        assert.deepEqual(observations, [
          { previous: ["A", " B "], current: ["A", "a", " B "] },
          { previous: ["A", "a", " B "], current: ["a", " B "] },
        ]);
        assert.equal(observations[0].previous, originalReading);
        assert.equal(observations[1].previous, observations[0].current);
        assert.equal(faq.sectionKeys, originalSections);

        release();
        release();
        assert.deepEqual(requestOpen("a", false), changed);
        assert.deepEqual(requestOpen(" B ", false), changed);
        assert.deepEqual(faq.openKeys, []);
        assert.deepEqual(originalReading, ["A", " B "]);
        assert.equal(observations.length, 2);
        faq.dispose();
      `);
    });

    await context.test("rejects invalid inputs without changing existing section state", () => {
      check(`
        const sectionKeys = ["A", "B"];
        const active = MultipleAccordion.create({ sectionKeys, initialOpenKeys: ["B"] });
        const original = active.openKeys;
        for (const options of [
          undefined, null, [], {}, { sectionKeys: "A" }, { sectionKeys: [] }, { sectionKeys: new Array(1) },
          { sectionKeys: [""] }, { sectionKeys: [null] }, { sectionKeys: ["A", "A"] },
          { sectionKeys, initialOpenKeys: undefined }, { sectionKeys, initialOpenKeys: null },
          { sectionKeys, initialOpenKeys: "A" }, { sectionKeys, initialOpenKeys: new Array(1) },
          { sectionKeys, initialOpenKeys: [""] }, { sectionKeys, initialOpenKeys: ["A", "A"] },
          { sectionKeys, initialOpenKeys: ["unknown", "A", "A"] },
        ]) {
          assert.throws(() => MultipleAccordion.create(options), TypeError);
        }
        assert.throws(() => Component.create(MultipleAccordionDefinition, { sectionKeys, initialOpenKeys: ["a"] }), RangeError);

        const omitted = MultipleAccordion.create({ sectionKeys });
        const empty = MultipleAccordion.create({ sectionKeys, initialOpenKeys: [] });
        assert.deepEqual(omitted.openKeys, []);
        assert.deepEqual(empty.openKeys, []);

        const observations = [];
        active.subscribeOpenChange((change) => { observations.push(change); });
        for (const key of [undefined, null, "", 0]) {
          assert.throws(() => active.requestOpen(key, true), TypeError);
        }
        for (const target of [undefined, null, 1, "false"]) {
          assert.throws(() => active.requestOpen("A", target), TypeError);
        }
        assert.throws(() => active.requestOpen("a", false), RangeError);
        assert.throws(() => active.requestOpen("a", undefined), RangeError);
        assert.throws(() => active.subscribeOpenChange(null), TypeError);
        assert.equal(active.openKeys, original);
        assert.deepEqual(observations, []);
        assert.equal(active.lifecycle, "active");
        assert.deepEqual(active.requestOpen("B", false), changed);
        assert.equal(observations.length, 1);
        active.dispose();
        omitted.dispose();
        empty.dispose();
      `);
    });

    await context.test("delivers eligible callbacks after failures and clears local occupation", () => {
      check(`
        const faq = MultipleAccordion.create({ sectionKeys: ["A", "B"], initialOpenKeys: ["A"] });
        const sibling = MultipleAccordion.create({ sectionKeys: ["A"] });
        const calls = [];
        const nested = [];
        const releaseFailure = faq.subscribeOpenChange(() => {
          calls.push("first");
          nested.push(faq.requestOpen("B", true), faq.requestOpen(null, undefined));
          assert.deepEqual(sibling.requestOpen("A", true), changed);
          releaseSkipped();
          faq.subscribeOpenChange(() => { calls.push("later"); });
          throw new Error("Observer failed.");
        });
        const duplicate = () => { calls.push("duplicate"); };
        const releaseSkipped = faq.subscribeOpenChange(duplicate);
        faq.subscribeOpenChange(duplicate);

        assert.throws(() => faq.requestOpen("B", true));
        assert.deepEqual(calls, ["first", "duplicate"]);
        assert.deepEqual(nested, [rejection("busy"), rejection("busy")]);
        assert.deepEqual(faq.openKeys, ["A", "B"]);
        assert.deepEqual(sibling.openKeys, ["A"]);

        releaseFailure();
        releaseSkipped();
        assert.deepEqual(faq.requestOpen("A", false), changed);
        assert.deepEqual(calls, ["first", "duplicate", "duplicate", "later"]);
        faq.dispose();
        sibling.dispose();
      `);
    });

    await context.test("finalisation during delivery preserves the committed reading and skips pending callbacks", () => {
      check(`
        const faq = MultipleAccordion.create({ sectionKeys: ["A", "B"] });
        const originalSections = faq.sectionKeys;
        const calls = [];
        const release = faq.subscribeOpenChange(({ current }) => {
          calls.push(current);
          faq.dispose();
          assert.deepEqual(faq.requestOpen(null, undefined), rejection("disposed"));
        });
        faq.subscribeOpenChange(() => { calls.push("skipped"); });

        assert.deepEqual(faq.requestOpen("B", true), changed);
        assert.deepEqual(calls, [["B"]]);
        assert.equal(faq.openKeys, calls[0]);
        assert.equal(faq.sectionKeys, originalSections);
        assert.equal(faq.lifecycle, "disposed");
        assert.deepEqual(faq.requestOpen("B", false), rejection("disposed"));
        assert.throws(() => faq.subscribeOpenChange(() => {}));
        release();
        release();
        faq.dispose();
        assert.deepEqual(calls, [["B"]]);
      `);
    });
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("exclusive opening and Accordion preserve one committed open key through the packed API", async (context) => {
  await withComponentsConsumer("protea-exclusive-opening-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component, Scope } from "@luscious-garden/protea-core";
        import { Accordion, AccordionComponent } from "@luscious-garden/protea-components/accordion";
        import { ExclusiveOpening, exclusiveOpenableGroupResultStatuses } from "@luscious-garden/protea-components/capabilities/opening/exclusive";

        const { changed, unchanged, rejected } = exclusiveOpenableGroupResultStatuses;
        const changedResult = { status: changed };
        const unchangedResult = { status: unchanged };
        const rejection = (reason) => ({ status: rejected, reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures ordered keys and delivers one coherent snapshot for a replacement", () => {
      check(`
        const scope = Scope.create();
        const authored = ["A", "a", " B "];
        const options = { memberKeys: authored, initialOpenKey: "A" };
        const group = ExclusiveOpening.create(scope, options);
        const sibling = ExclusiveOpening.create(scope, { memberKeys: authored });
        authored.reverse();
        options.initialOpenKey = "a";

        assert.deepEqual(group.memberKeys, ["A", "a", " B "]);
        assert.notEqual(group.memberKeys, authored);
        assert.equal(Object.isFrozen(group.memberKeys), true);
        assert.equal(group.openKey, "A");
        assert.equal(sibling.openKey, null);
        assert.equal("dispose" in group, false);

        const observations = [];
        group.subscribeOpenChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(group.openKey, change.current);
          observations.push(change);
        });

        assert.deepEqual(observations, []);
        assert.deepEqual(group.requestOpen("A", true), unchangedResult);
        assert.deepEqual(group.requestOpen(" B ", true), changedResult);
        assert.deepEqual(observations, [{ previous: "A", current: " B " }]);
        assert.deepEqual(group.requestOpen("A", false), unchangedResult);
        assert.deepEqual(group.requestOpen(" B ", true), unchangedResult);
        assert.deepEqual(group.requestOpen(" B ", false), changedResult);
        assert.deepEqual(group.requestOpen(" B ", false), unchangedResult);
        assert.deepEqual(observations, [
          { previous: "A", current: " B " },
          { previous: " B ", current: null },
        ]);

        assert.deepEqual(sibling.requestOpen("a", true), changedResult);
        assert.equal(group.openKey, null);
        assert.equal(observations.length, 2);
        scope.dispose();
      `);
    });

    await context.test("distinguishes malformed inputs and unknown keys without affecting the scope", () => {
      check(`
        const scope = Scope.create();
        for (const options of [
          undefined, null, {}, { memberKeys: [] }, { memberKeys: "A" }, { memberKeys: new Array(1) },
          { memberKeys: [null] }, { memberKeys: [""] }, { memberKeys: ["A", "A"] },
          { memberKeys: ["A"], initialOpenKey: null }, { memberKeys: ["A"], initialOpenKey: undefined },
          { memberKeys: ["A"], initialOpenKey: "" },
        ]) {
          assert.throws(() => ExclusiveOpening.create(scope, options), TypeError);
        }
        assert.throws(() => ExclusiveOpening.create(scope, { memberKeys: ["A"], initialOpenKey: "a" }), RangeError);

        const group = ExclusiveOpening.create(scope, { memberKeys: ["A"], initialOpenKey: "A" });
        for (const key of [undefined, null, "", 0]) {
          assert.throws(() => group.requestOpen(key, true), TypeError);
        }
        for (const target of [undefined, null, 1, "false"]) {
          assert.throws(() => group.requestOpen("A", target), TypeError);
        }
        assert.throws(() => group.requestOpen("a", true), RangeError);
        assert.throws(() => group.subscribeOpenChange(null), TypeError);
        assert.equal(group.openKey, "A");
        assert.equal(scope.lifecycle, "active");

        scope.dispose();
        assert.throws(() => ExclusiveOpening.create(scope, { memberKeys: ["A"] }));
      `);
    });

    await context.test("observes in order after failures and clears local occupation", () => {
      check(`
        const scope = Scope.create();
        const group = ExclusiveOpening.create(scope, { memberKeys: ["A", "B"], initialOpenKey: "A" });
        const sibling = ExclusiveOpening.create(scope, { memberKeys: ["A"] });
        const calls = [];
        const nested = [];
        const failure = group.subscribeOpenChange(({ current }) => {
          calls.push("first");
          nested.push(group.requestOpen(current, true), group.requestOpen(null, undefined));
          assert.deepEqual(sibling.requestOpen("A", true), changedResult);
          releaseOne();
          group.subscribeOpenChange(() => { calls.push("later"); });
          throw undefined;
        });
        const duplicate = ({ current }) => { calls.push(current); };
        const releaseOne = group.subscribeOpenChange(duplicate);
        group.subscribeOpenChange(duplicate);

        assert.throws(() => group.requestOpen("B", true));
        assert.deepEqual(calls, ["first", "B"]);
        assert.deepEqual(nested, [rejection("busy"), rejection("busy")]);
        assert.equal(group.openKey, "B");
        assert.equal(sibling.openKey, "A");

        failure();
        releaseOne();
        assert.deepEqual(group.requestOpen("A", true), changedResult);
        assert.deepEqual(calls, ["first", "B", "A", "later"]);
        scope.dispose();
      `);
    });

    await context.test("disposal stops pending callbacks and retains the committed state", () => {
      check(`
        const scope = Scope.create();
        const group = ExclusiveOpening.create(scope, { memberKeys: ["A", "B"] });
        const calls = [];
        const release = group.subscribeOpenChange(({ current }) => {
          calls.push(current);
          scope.dispose();
          assert.deepEqual(group.requestOpen(null, undefined), rejection("disposed"));
        });
        group.subscribeOpenChange(() => { calls.push("skipped"); });

        assert.deepEqual(group.requestOpen("B", true), changedResult);
        assert.deepEqual(calls, ["B"]);
        assert.equal(group.openKey, "B");
        assert.deepEqual(group.memberKeys, ["A", "B"]);
        assert.deepEqual(group.requestOpen("B", false), rejection("disposed"));
        assert.throws(() => group.subscribeOpenChange(() => {}));
        release();
        release();
      `);
    });

    await context.test("failed registration preserves the borrowed lifetime and its other groups", () => {
      check(`
        const owner = Scope.create();
        let refuseRegistration = false;
        let retainedRelease;
        const scope = {
          get lifecycle() { return owner.lifecycle; },
          addCleanup(release) {
            if (refuseRegistration) {
              retainedRelease = release;
              throw new Error("Registration failed.");
            }
            owner.addCleanup(release);
          },
          dispose() { owner.dispose(); },
        };
        const group = ExclusiveOpening.create(scope, { memberKeys: ["A"] });
        refuseRegistration = true;
        assert.throws(() => ExclusiveOpening.create(scope, { memberKeys: ["B"] }));
        assert.equal(scope.lifecycle, "active");
        assert.equal(typeof retainedRelease, "function");
        assert.doesNotThrow(retainedRelease);
        assert.deepEqual(group.requestOpen("A", true), changedResult);
        owner.dispose();
      `);
    });

    await context.test("Accordion creation routes share an identity and own independent lifetimes", () => {
      check(`
        const sectionKeys = ["one", "two"];
        const options = { sectionKeys, initialOpenKey: "one" };
        assert.equal(Object.isFrozen(Accordion), true);
        assert.deepEqual(Reflect.ownKeys(Accordion), ["create"]);
        assert.throws(() => Reflect.construct(Accordion, []), TypeError);
        const { create } = Accordion;
        const convenient = create(options);
        const explicit = Component.create(AccordionComponent, options);
        const initiallyClosed = Accordion.create({ sectionKeys });
        assert.equal(convenient.identity, AccordionComponent.identity);
        assert.ok(convenient instanceof AccordionComponent);
        assert.ok(explicit instanceof AccordionComponent);
        assert.equal(explicit.identity, AccordionComponent.identity);
        assert.equal(convenient.identity, explicit.identity);
        assert.notEqual(convenient, explicit);
        assert.notEqual(convenient.sectionKeys, explicit.sectionKeys);
        assert.equal("memberKeys" in convenient, false);
        assert.equal(initiallyClosed.openKey, null);
        assert.throws(() => Accordion.create({ sectionKeys, initialOpenKey: undefined }), TypeError);

        sectionKeys.reverse();
        assert.equal(Object.isFrozen(convenient.sectionKeys), true);
        assert.deepEqual(convenient.sectionKeys, ["one", "two"]);
        assert.equal(convenient.openKey, "one");

        const { requestOpen, subscribeOpenChange } = convenient;
        const observations = [];
        subscribeOpenChange((change) => {
          assert.equal(convenient.openKey, change.current);
          observations.push(change);
        });

        assert.deepEqual(requestOpen("two", true), changedResult);
        assert.deepEqual(requestOpen("one", false), unchangedResult);
        assert.deepEqual(observations, [{ previous: "one", current: "two" }]);
        assert.equal(explicit.openKey, "one");

        convenient.dispose();
        assert.equal(convenient.lifecycle, "disposed");
        assert.equal(convenient.openKey, "two");
        assert.deepEqual(requestOpen("two", false), rejection("disposed"));
        assert.equal(observations.length, 1);
        assert.equal(explicit.lifecycle, "active");
        assert.deepEqual(explicit.requestOpen("one", false), changedResult);
        assert.equal(explicit.openKey, null);
        assert.equal(initiallyClosed.lifecycle, "active");
        explicit.dispose();
        initiallyClosed.dispose();
      `);
    });
  });
});

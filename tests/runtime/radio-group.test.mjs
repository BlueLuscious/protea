import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("RadioGroup owns one optional selection through the packed public API", async (context) => {
  await withComponentsConsumer("protea-radio-group-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { RadioGroup, RadioGroupComponent, radioGroupResultStatuses } from "@luscious-garden/protea-components/radio-group";

        const choices = [
          { key: "Title", label: "Title" },
          { key: "title", disabled: false },
          { key: " priority ", disabled: true },
        ];
        const changed = { status: radioGroupResultStatuses.changed };
        const unchanged = { status: radioGroupResultStatuses.unchanged };
        const rejected = (reason) => ({ status: radioGroupResultStatuses.rejected, reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures declared fields and commits replacements independently for each instance", () => {
      check(`
        assert.equal(Object.isFrozen(RadioGroup), true);
        assert.deepEqual(Reflect.ownKeys(RadioGroup), ["create"]);
        assert.throws(() => Reflect.construct(RadioGroup, []), TypeError);
        const { create } = RadioGroup;
        const first = create({ choices });
        const second = Component.create(RadioGroupComponent, { choices, initialSelectedKey: "title" });
        const captured = first.choices;
        assert.equal(first.identity, RadioGroupComponent.identity);
        assert.ok(first instanceof RadioGroupComponent);
        assert.ok(second instanceof RadioGroupComponent);
        assert.equal(second.identity, RadioGroupComponent.identity);
        assert.equal(first.selectedKey, null);
        assert.equal(second.selectedKey, "title");
        assert.notEqual(captured, choices);
        assert.notEqual(captured, second.choices);
        assert.notEqual(captured[0], choices[0]);
        assert.equal(Object.isFrozen(captured), true);
        assert.equal(captured.every(Object.isFrozen), true);

        choices[0].key = "replacement";
        choices[1].disabled = true;
        choices[2].disabled = false;
        choices.reverse();
        assert.deepEqual(captured, [
          { key: "Title" },
          { key: "title", disabled: false },
          { key: " priority ", disabled: true },
        ]);

        const observations = [];
        const { requestSelection, subscribeSelectionChange } = first;
        subscribeSelectionChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(first.selectedKey, change.current);
          observations.push(change);
        });
        assert.deepEqual(requestSelection(" priority "), rejected("denied"));
        assert.equal(first.selectedKey, null);
        assert.deepEqual(observations, []);
        assert.deepEqual(requestSelection("Title"), changed);
        assert.deepEqual(requestSelection("Title"), unchanged);
        assert.deepEqual(requestSelection("title"), changed);
        assert.deepEqual(observations, [
          { previous: null, current: "Title" },
          { previous: "Title", current: "title" },
        ]);
        assert.equal(second.selectedKey, "title");

        first.dispose();
        assert.equal(first.choices, captured);
        assert.equal(first.selectedKey, "title");
        assert.equal(observations.length, 2);
        assert.equal(second.lifecycle, "active");
        second.dispose();
      `);
    });

    await context.test("distinguishes malformed inputs, unknown keys and disabled choices", () => {
      check(`
        for (const options of [
          undefined, null, [], {}, { choices: null }, { choices: [] }, { choices: new Array(1) },
          { choices: [null] }, { choices: [[]] }, { choices: [{}] }, { choices: [{ key: "" }] },
          { choices: [{ key: 1 }] }, { choices: [{ key: "x", disabled: undefined }] },
          { choices: [{ key: "x", disabled: 1 }] },
          { choices: [...choices, { key: "title", disabled: true }] },
          { choices, initialSelectedKey: undefined }, { choices, initialSelectedKey: null },
          { choices, initialSelectedKey: "" }, { choices, initialSelectedKey: 1 },
        ]) {
          assert.throws(() => RadioGroup.create(options), TypeError);
        }
        for (const initialSelectedKey of ["missing", " priority "]) {
          assert.throws(() => Component.create(RadioGroupComponent, { choices, initialSelectedKey }), RangeError);
        }

        const group = RadioGroup.create({ choices: [{ key: "only", disabled: true }] });
        assert.equal(group.selectedKey, null);
        for (const key of [undefined, null, "", 1]) {
          assert.throws(() => group.requestSelection(key), TypeError);
        }
        assert.throws(() => group.requestSelection("Only"), RangeError);
        assert.throws(() => group.subscribeSelectionChange(null), TypeError);
        assert.deepEqual(group.requestSelection("only"), rejected("denied"));
        assert.equal(group.selectedKey, null);
        group.dispose();
      `);
    });

    await context.test("handles reentry, failed observers, independent releases and disposal during delivery", () => {
      check(`
        const group = RadioGroup.create({ choices, initialSelectedKey: "Title" });
        const failure = new Error("observer failed");
        const deliveries = [];
        const listener = (change) => {
          assert.equal(group.selectedKey, change.current);
          assert.deepEqual(group.requestSelection(change.current), rejected("busy"));
          assert.deepEqual(group.requestSelection(null), rejected("busy"));
          deliveries.push(change);
        };
        const releaseFailure = group.subscribeSelectionChange(() => { throw failure; });
        const releaseFirst = group.subscribeSelectionChange(listener);
        const releaseSecond = group.subscribeSelectionChange(listener);
        releaseFirst();
        releaseFirst();

        assert.throws(() => group.requestSelection("title"), (error) => {
          assert.ok(error instanceof AggregateError);
          assert.deepEqual(error.errors, [failure]);
          return true;
        });
        assert.equal(group.selectedKey, "title");
        assert.deepEqual(deliveries, [{ previous: "Title", current: "title" }]);
        releaseFailure();
        releaseSecond();

        const releaseDisposing = group.subscribeSelectionChange(() => {
          group.dispose();
          assert.deepEqual(group.requestSelection(null), rejected("disposed"));
        });
        const releasePending = group.subscribeSelectionChange(listener);
        assert.deepEqual(group.requestSelection("Title"), changed);
        assert.equal(group.selectedKey, "Title");
        assert.equal(group.lifecycle, "disposed");
        assert.deepEqual(group.requestSelection("missing"), rejected("disposed"));
        assert.throws(() => group.subscribeSelectionChange(listener));
        assert.equal(deliveries.length, 1);
        releaseDisposing();
        releasePending();
      `);
    });
  });
});

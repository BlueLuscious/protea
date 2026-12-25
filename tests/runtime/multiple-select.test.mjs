import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("MultipleSelect owns an ordered selection through the packed public API", async (context) => {
  await withComponentsConsumer("protea-multiple-select-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import {
          MultipleSelect,
          MultipleSelectComponent,
          multipleSelectResultStatuses,
        } from "@luscious-garden/protea-components/select/multiple";

        const options = [
          { value: "Alpha" },
          { value: "alpha", disabled: false },
          { value: "Beta" },
          { value: " disabled ", disabled: true },
          { value: "Delta" },
        ];
        const changed = { status: multipleSelectResultStatuses.changed };
        const unchanged = { status: multipleSelectResultStatuses.unchanged };
        const rejected = (reason) => ({ status: multipleSelectResultStatuses.rejected, reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures caller data and emits one committed snapshot for a whole-set replacement", () => {
      check(`
        const initialSelectedValues = ["alpha", "Alpha"];
        const select = MultipleSelect.create({ options, initialSelectedValues });
        const sibling = Component.create(MultipleSelectComponent, { options });
        assert.deepEqual(select.identity, { namespace: "protea", name: "multiple-select" });
        assert.equal(select.identity, sibling.identity);
        assert.ok(select instanceof MultipleSelectComponent);
        assert.deepEqual(sibling.selectedValues, []);

        const captured = select.options;
        const initial = select.selectedValues;
        assert.notEqual(captured, options);
        assert.notEqual(captured[0], options[0]);
        assert.ok(Object.isFrozen(captured));
        assert.ok(captured.every(Object.isFrozen));
        assert.ok(Object.isFrozen(initial));

        options[0].value = "mutated";
        options[1].disabled = true;
        options.reverse();
        initialSelectedValues.length = 0;
        assert.deepEqual(captured.map(({ value }) => value), ["Alpha", "alpha", "Beta", " disabled ", "Delta"]);
        assert.equal(captured[1].disabled, false);
        assert.deepEqual(initial, ["Alpha", "alpha"]);

        const observations = [];
        const { requestSelection, subscribeSelectionChange } = select;
        subscribeSelectionChange((change) => {
          assert.equal(select.selectedValues, change.current);
          assert.ok(Object.isFrozen(change));
          assert.ok(Object.isFrozen(change.previous));
          assert.ok(Object.isFrozen(change.current));
          observations.push(change);
        });
        assert.deepEqual(observations, []);
        assert.deepEqual(requestSelection(["alpha", "Alpha"]), unchanged);
        assert.equal(select.selectedValues, initial);
        assert.deepEqual(observations, []);

        const nextValues = ["Delta", "Beta"];
        assert.deepEqual(requestSelection(nextValues), changed);
        nextValues.reverse();
        nextValues.pop();
        assert.deepEqual(observations, [{ previous: ["Alpha", "alpha"], current: ["Beta", "Delta"] }]);
        assert.equal(observations[0].previous, initial);
        assert.deepEqual(sibling.selectedValues, []);
        assert.deepEqual(requestSelection([]), changed);
        assert.deepEqual(observations[1], { previous: ["Beta", "Delta"], current: [] });
        assert.deepEqual(requestSelection([]), unchanged);
        assert.equal(observations.length, 2);

        select.dispose();
        sibling.dispose();
      `);
    });

    await context.test("permits retaining or removing initial disabled membership and rejects additions atomically", () => {
      check(`
        const select = MultipleSelect.create({ options, initialSelectedValues: [" disabled ", "Alpha"] });
        assert.deepEqual(select.selectedValues, ["Alpha", " disabled "]);

        const observations = [];
        select.subscribeSelectionChange(({ current }) => observations.push(current));
        assert.deepEqual(select.requestSelection([" disabled ", "Beta"]), changed);
        assert.deepEqual(select.requestSelection(["Beta"]), changed);
        const beforeDenial = select.selectedValues;
        assert.deepEqual(select.requestSelection(["Delta", " disabled "]), rejected("denied"));
        assert.equal(select.selectedValues, beforeDenial);
        assert.deepEqual(beforeDenial, ["Beta"]);
        assert.deepEqual(observations, [["Beta", " disabled "], ["Beta"]]);
        select.dispose();
      `);
    });

    await context.test("rejects malformed catalogues, duplicate membership and unknown values without committing", () => {
      check(`
        for (const config of [
          undefined, null, [], {}, { options: [] }, { options: new Array(1) },
          { options: [null] }, { options: [{ value: "" }] },
          { options: [{ value: "x", disabled: undefined }] }, { options: [{ value: "x", disabled: 1 }] },
          { options: [...options, { value: "Alpha" }] },
          { options, initialSelectedValues: undefined }, { options, initialSelectedValues: ["Alpha", "Alpha"] },
        ]) {
          assert.throws(() => MultipleSelect.create(config), TypeError);
        }
        assert.throws(() => MultipleSelect.create({ options, initialSelectedValues: ["missing"] }), RangeError);

        const select = MultipleSelect.create({ options, initialSelectedValues: ["Alpha"] });
        const observations = [];
        select.subscribeSelectionChange(({ current }) => observations.push(current));
        for (const nextValues of [null, "Beta", ["Beta", ""], ["Beta", 3], ["Beta", "Beta"], new Array(1)]) {
          assert.throws(() => select.requestSelection(nextValues), TypeError);
        }
        assert.throws(() => select.requestSelection(["Beta", "missing"]), RangeError);
        assert.throws(() => select.subscribeSelectionChange(null), TypeError);
        assert.deepEqual(select.selectedValues, ["Alpha"]);
        assert.deepEqual(observations, []);
        assert.deepEqual(select.requestSelection(["Beta"]), changed);
        assert.deepEqual(observations, [["Beta"]]);
        select.dispose();
      `);
    });

    await context.test("serialises observation, keeps commitment on failure and cancels pending turns on disposal", () => {
      check(`
        const select = MultipleSelect.create({ options });
        const observerFailure = new Error("observer failed");
        const observations = [];
        const releaseFailure = select.subscribeSelectionChange(() => { throw observerFailure; });
        const observe = (change) => {
          assert.equal(select.selectedValues, change.current);
          assert.deepEqual(select.requestSelection(null), rejected("busy"));
          observations.push(change.current);
        };
        const releaseDuplicate = select.subscribeSelectionChange(observe);
        const releaseObserver = select.subscribeSelectionChange(observe);
        releaseDuplicate();
        releaseDuplicate();

        assert.throws(() => select.requestSelection(["Alpha"]), (error) => {
          assert.ok(error instanceof AggregateError);
          assert.deepEqual(error.errors, [observerFailure]);
          return true;
        });
        assert.deepEqual(select.selectedValues, ["Alpha"]);
        assert.deepEqual(observations, [["Alpha"]]);
        releaseFailure();
        releaseObserver();

        const releaseDisposing = select.subscribeSelectionChange(() => { select.dispose(); });
        const releasePending = select.subscribeSelectionChange(observe);
        assert.deepEqual(select.requestSelection(["Beta"]), changed);
        assert.deepEqual(observations, [["Alpha"]]);
        assert.equal(select.lifecycle, "disposed");
        assert.deepEqual(select.selectedValues, ["Beta"]);
        assert.deepEqual(select.requestSelection(null), rejected("disposed"));
        assert.throws(() => select.subscribeSelectionChange(observe));
        releaseDisposing();
        releasePending();
        select.dispose();
      `);
    });

    await context.test("locks before reading request values and checks the lifetime before commitment", () => {
      check(`
        const select = MultipleSelect.create({ options });
        const observations = [];
        select.subscribeSelectionChange(({ current }) => observations.push(current));
        const reentering = ["Alpha"];
        Object.defineProperty(reentering, "0", {
          get() {
            assert.deepEqual(select.requestSelection(["Delta"]), rejected("busy"));
            return "Alpha";
          },
        });
        assert.deepEqual(select.requestSelection(reentering), changed);
        assert.deepEqual(observations, [["Alpha"]]);

        const disposing = ["Beta"];
        Object.defineProperty(disposing, "0", {
          get() {
            select.dispose();
            return "Beta";
          },
        });
        assert.deepEqual(select.requestSelection(disposing), rejected("disposed"));
        assert.deepEqual(select.selectedValues, ["Alpha"]);
        assert.deepEqual(observations, [["Alpha"]]);
      `);
    });
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Input creates independent confirmed-value editors through the packed public API", async (context) => {
  await withComponentsConsumer("protea-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component, ComponentBase } from "@luscious-garden/protea-core";
        import { Inputting } from "@luscious-garden/protea-components/capabilities/inputting";
        import { Input, InputComponent } from "@luscious-garden/protea-components/input";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        const acceptsVolume = (candidate) => typeof candidate === "number" &&
          Number.isSafeInteger(candidate) && candidate >= 0 && candidate <= 100;
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("the public API and direct Core creation share one identity across value domains", () => {
      check(`
        assert.equal(Object.isFrozen(Input), true);
        assert.deepEqual(Reflect.ownKeys(Input), ["create"]);
        assert.throws(() => Reflect.construct(Input, []), TypeError);
        const { create } = Input;
        const { identity } = InputComponent;
        const options = { initialValue: 50, accepts: acceptsVolume };
        const first = create(options);
        const second = Component.create(InputComponent, options);
        const text = create({ initialValue: "title", accepts: (value) => typeof value === "string" });
        const third = Component.create(first.constructor, { initialValue: 25, accepts: acceptsVolume });
        assert.ok(Object.isFrozen(InputComponent));
        assert.ok(Object.isFrozen(InputComponent.identity));
        assert.deepEqual(identity, { namespace: "protea", name: "input" });
        assert.equal(identity, InputComponent.identity);
        for (const editor of [first, second, text, third]) {
          assert.equal(editor.identity, identity);
          assert.ok(editor instanceof InputComponent);
          assert.equal(editor.lifecycle, "active");
        }
        assert.notEqual(first, second);
        assert.notEqual(first, third);
        assert.notEqual(second, text);

        const { requestValue, subscribeValueChange, dispose } = first;
        const changes = [];
        let otherChanges = 0;
        const release = subscribeValueChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(first.value, change.current);
          changes.push(change);
        });
        second.subscribeValueChange(() => { otherChanges += 1; });
        assert.deepEqual(requestValue(75), changed);
        assert.equal(first.value, 75);
        assert.equal(second.value, 50);
        assert.equal(third.value, 25);
        assert.equal(text.value, "title");
        assert.deepEqual(changes, [{ previous: 50, current: 75 }]);
        assert.equal(otherChanges, 0);
        dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(first.value, 75);
        assert.deepEqual(requestValue(100), rejected("disposed"));
        assert.throws(() => subscribeValueChange(() => {}));
        release();
        release();

        assert.equal(second.lifecycle, "active");
        assert.equal(third.lifecycle, "active");
        assert.equal(text.lifecycle, "active");
        assert.deepEqual(second.requestValue(100), changed);
        assert.deepEqual(third.requestValue(0), changed);
        assert.deepEqual(text.requestValue("body"), changed);
        assert.equal(otherChanges, 1);
        second.dispose();
        third.dispose();
        text.dispose();
      `);
    });

    await context.test("generic Input and an authored volume component agree on outcomes and snapshots", () => {
      check(`
        class Volume extends ComponentBase {
          static identity = Object.freeze({ namespace: "example", name: "volume" });
          #editable;
          unit = "percent";

          constructor(context) {
            super(context);
            const { scope, options } = context;
            this.#editable = Inputting.create(scope, { initialValue: options.initialValue, accepts: acceptsVolume });
            this.requestValue = this.#editable.requestValue.bind(this.#editable);
            this.subscribeValueChange = this.#editable.subscribeValueChange.bind(this.#editable);
          }

          get value() { return this.#editable.value; }
        }
        const generic = Input.create({ initialValue: 50, accepts: acceptsVolume });
        const volume = Component.create(Volume, { initialValue: 50 });
        assert.notEqual(generic.identity, volume.identity);
        assert.ok(volume instanceof Volume);
        assert.equal(volume.unit, "percent");
        const genericChanges = [];
        const volumeChanges = [];
        generic.subscribeValueChange((change) => { genericChanges.push(change); });
        volume.subscribeValueChange((change) => { volumeChanges.push(change); });
        for (const [next, outcome] of [[75, changed], [75, unchanged], [120, rejected("denied")], ["75", rejected("denied")]]) {
          assert.deepEqual(generic.requestValue(next), outcome);
          assert.deepEqual(volume.requestValue(next), outcome);
          assert.equal(generic.value, 75);
          assert.equal(volume.value, 75);
        }
        assert.deepEqual(genericChanges, [{ previous: 50, current: 75 }]);
        assert.deepEqual(volumeChanges, genericChanges);
        volume.dispose();
        assert.equal(generic.lifecycle, "active");
        assert.deepEqual(generic.requestValue(80), changed);
        assert.deepEqual(volume.requestValue(80), rejected("disposed"));
        generic.dispose();
      `);
    });

    await context.test("creation failures propagate through both entries and Core releases a failed model scope", () => {
      check(`
        const sibling = Input.create({ initialValue: 50, accepts: acceptsVolume });
        const failure = new Error("initial predicate failed");
        for (const create of [Input.create, (options) => Component.create(InputComponent, options)]) {
          assert.throws(() => create(), TypeError);
          assert.throws(() => create({ initialValue: 50 }), TypeError);
          assert.throws(() => create({ initialValue: null, accepts: acceptsVolume }), TypeError);
          assert.throws(() => create({ initialValue: 120, accepts: acceptsVolume }), RangeError);
          assert.throws(() => create({ initialValue: 50, accepts: () => Promise.resolve(true) }), TypeError);
          assert.throws(() => create({ initialValue: 50, accepts() { throw failure; } }), (error) => error === failure);
        }
        assert.equal(sibling.lifecycle, "active");
        assert.deepEqual(sibling.requestValue(75), changed);
        sibling.dispose();

        let ownedScope;
        let releases = 0;
        class ContainingInput extends InputComponent {
          static identity = Object.freeze({ name: "containing-input" });

          constructor(context) {
            ownedScope = context.scope;
            ownedScope.addCleanup(() => { releases += 1; });
            super(context);
          }
        }
        assert.throws(() => Component.create(ContainingInput, { initialValue: 120, accepts: acceptsVolume }), RangeError);
        assert.equal(ownedScope.lifecycle, "disposed");
        assert.equal(releases, 1);
        ownedScope.dispose();
        assert.equal(releases, 1);
        const valid = Component.create(ContainingInput, { initialValue: 50, accepts: acceptsVolume });
        assert.equal(valid.value, 50);
        assert.equal(ownedScope.lifecycle, "active");
        valid.dispose();
        assert.equal(ownedScope.lifecycle, "disposed");
        assert.equal(releases, 2);
      `);
    });

    await context.test("owned lifetime and bound operations preserve reentrancy and notification cleanup", () => {
      check(`
        let input;
        input = Input.create({ initialValue: 50, accepts(next) {
          if (input) assert.deepEqual(input.requestValue(51), rejected("busy"));
          return acceptsVolume(next);
        } });
        const { requestValue, subscribeValueChange, dispose } = input;
        const calls = [];
        const release = subscribeValueChange(({ current }) => {
          assert.equal(input.value, current);
          assert.deepEqual(requestValue(null), rejected("busy"));
          calls.push(["first", current]);
          if (current === 80) {
            dispose();
            assert.deepEqual(requestValue(null), rejected("disposed"));
          }
        });
        const releasePending = subscribeValueChange(({ current }) => { calls.push(["pending", current]); });
        assert.deepEqual(requestValue(75), changed);
        assert.deepEqual(requestValue(80), changed);
        assert.deepEqual(calls, [["first", 75], ["pending", 75], ["first", 80]]);
        assert.equal(input.value, 80);
        assert.equal(input.lifecycle, "disposed");
        assert.deepEqual(requestValue(null), rejected("disposed"));
        assert.throws(() => subscribeValueChange(() => {}));
        release();
        releasePending();
        dispose();

        let ending;
        ending = Input.create({ initialValue: 50, accepts() {
          if (ending) ending.dispose();
          return true;
        } });
        let notifications = 0;
        ending.subscribeValueChange(() => { notifications += 1; });
        assert.deepEqual(ending.requestValue(75), rejected("disposed"));
        assert.equal(ending.value, 50);
        assert.equal(notifications, 0);
        assert.equal(ending.lifecycle, "disposed");
      `);
    });
  });
});

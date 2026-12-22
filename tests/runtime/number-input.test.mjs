import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("NumberInput confirms safe integers through the packed public API", async (context) => {
  await withComponentsConsumer("protea-number-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { NumberInput, NumberInputComponent } from "@luscious-garden/protea-components/input/number";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("both creation paths share an identity, capture options and isolate lifetimes", () => {
      check(`
        assert.equal(Object.isFrozen(NumberInput), true);
        assert.deepEqual(Reflect.ownKeys(NumberInput), ["create"]);
        assert.throws(() => Reflect.construct(NumberInput, []), TypeError);
        const { create } = NumberInput;
        const { identity } = NumberInputComponent;
        let initialValue = Number.MIN_SAFE_INTEGER;
        let reads = 0;
        const options = { get initialValue() { reads += 1; return initialValue; } };
        const first = create(options);
        const second = Component.create(NumberInputComponent, { initialValue: -0 });
        initialValue = 1;

        assert.equal(Object.isFrozen(NumberInputComponent), true);
        assert.deepEqual(identity, { namespace: "protea", name: "number-input" });
        assert.equal(identity, NumberInputComponent.identity);
        assert.equal(first.identity, identity);
        assert.ok(first instanceof NumberInputComponent);
        assert.ok(second instanceof NumberInputComponent);
        assert.equal(second.identity, identity);
        assert.notEqual(first, second);
        assert.equal(reads, 1);
        assert.equal(first.value, Number.MIN_SAFE_INTEGER);
        assert.equal(second.value, 0);

        const { requestValue, dispose } = first;
        assert.deepEqual(requestValue(Number.MAX_SAFE_INTEGER), changed);
        assert.equal(first.value, Number.MAX_SAFE_INTEGER);
        assert.equal(second.value, 0);
        dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(first.value, Number.MAX_SAFE_INTEGER);
        assert.equal(second.lifecycle, "active");
        assert.deepEqual(second.requestValue(-7), changed);
        second.dispose();
      `);
    });

    await context.test("initial state capture cannot revive a disposed construction scope", () => {
      check(`
        let scope;
        class EndingInput extends NumberInputComponent {
          static identity = Object.freeze({ name: "ending-input" });

          constructor(context) {
            scope = context.scope;
            super(context);
          }
        }
        const options = { get initialValue() {
          scope.dispose();
          return 1;
        } };
        assert.throws(() => Component.create(EndingInput, options), TypeError);
        assert.equal(scope.lifecycle, "disposed");
      `);
    });

    await context.test("construction requires explicit options and validation preserves the confirmed value", () => {
      check(`
        const { create } = NumberInput;
        assert.throws(() => create(), TypeError);
        assert.throws(() => Component.create(NumberInputComponent, undefined), TypeError);
        for (const invalid of [undefined, null, [], false, 0, "options", Symbol(), () => {}, {}]) {
          assert.throws(() => create(invalid), TypeError);
        }

        const field = create({ initialValue: 4 });
        let changes = 0;
        field.subscribeValueChange(() => { changes += 1; });

        for (const invalid of [undefined, null, "4", true, 4n, {}, Symbol(), Object(4)]) {
          assert.throws(() => create({ initialValue: invalid }), TypeError);
          assert.throws(() => field.requestValue(invalid), TypeError);
        }
        for (const invalid of [NaN, Infinity, -Infinity, 1.5, Number.MIN_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER + 1]) {
          assert.throws(() => create({ initialValue: invalid }), RangeError);
          assert.throws(() => field.requestValue(invalid), RangeError);
        }
        assert.throws(() => field.subscribeValueChange(null), TypeError);
        assert.equal(field.value, 4);
        assert.equal(changes, 0);
        field.dispose();
      `);
    });

    await context.test("normalised changes survive listener failure and disposal cancels pending delivery", () => {
      check(`
        const field = NumberInput.create({ initialValue: 1 });
        const failure = new Error("observer failed");
        const changes = [];
        const releaseFailure = field.subscribeValueChange(() => { throw failure; });
        const release = field.subscribeValueChange((change) => {
          assert.equal(field.value, change.current);
          assert.equal(Object.isFrozen(change), true);
          assert.deepEqual(field.requestValue(NaN), rejected("busy"));
          changes.push(change);
        });

        assert.throws(() => field.requestValue(-0), (error) => {
          assert.ok(error instanceof AggregateError);
          assert.deepEqual(error.errors, [failure]);
          return true;
        });
        assert.equal(field.value, 0);
        assert.deepEqual(changes, [{ previous: 1, current: 0 }]);
        releaseFailure();
        assert.deepEqual(field.requestValue(0), unchanged);
        assert.deepEqual(field.requestValue(-0), unchanged);
        assert.equal(changes.length, 1);
        release();
        release();

        const releaseDisposing = field.subscribeValueChange(() => {
          field.dispose();
          assert.deepEqual(field.requestValue("invalid"), rejected("disposed"));
        });
        const releasePending = field.subscribeValueChange((change) => { changes.push(change); });

        assert.deepEqual(field.requestValue(-2), changed);
        assert.equal(field.value, -2);
        assert.equal(field.lifecycle, "disposed");
        assert.deepEqual(field.requestValue(NaN), rejected("disposed"));
        assert.throws(() => field.subscribeValueChange(() => {}));
        assert.equal(changes.length, 1);
        releaseDisposing();
        releasePending();
      `);
    });
  });
});

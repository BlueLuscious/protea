import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("numeric inputs confirm configured primitive numbers through the packed public API", async (context) => {
  await withComponentsConsumer("protea-number-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { NumberInput, NumberInputComponent } from "@luscious-garden/protea-components/input/number";
        import { PositiveNumberInput, PositiveNumberInputComponent } from "@luscious-garden/protea-components/input/positive-number";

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
        for (const invalid of [NaN, Infinity, -Infinity]) {
          assert.throws(() => create({ initialValue: invalid }), RangeError);
          assert.throws(() => field.requestValue(invalid), RangeError);
        }
        assert.throws(() => field.subscribeValueChange(null), TypeError);
        assert.equal(field.value, 4);
        assert.equal(changes, 0);
        field.dispose();
      `);
    });

    await context.test("the finite default admits fractions and finite numbers outside the safe integer range", () => {
      check(`
        for (const create of [NumberInput.create, (options) => Component.create(NumberInputComponent, options)]) {
          const field = create({ initialValue: 1.5 });
          const changes = [];
          field.subscribeValueChange((change) => changes.push(change));

          assert.equal(field.value, 1.5);
          assert.deepEqual(field.requestValue(-0.5), changed);
          assert.deepEqual(field.requestValue(Number.MAX_VALUE), changed);
          assert.deepEqual(field.requestValue(Number.MAX_VALUE), unchanged);
          assert.deepEqual(changes, [
            { previous: 1.5, current: -0.5 },
            { previous: -0.5, current: Number.MAX_VALUE },
          ]);
          field.dispose();
        }
      `);
    });

    await context.test("domain and sign are independent captured rules for creation and requests", () => {
      check(`
        for (const create of [NumberInput.create, (options) => Component.create(NumberInputComponent, options)]) {
          for (const selector of [{ domain: "integer" }, { domain: null }, { sign: ">=0" }, { sign: 0 }]) {
            assert.throws(() => create({ initialValue: 1, ...selector }), TypeError);
          }

          const reads = [];
          const policy = { domain: "safe-integer", sign: "non-negative" };
          const stock = create({
            get domain() { reads.push("domain"); return policy.domain; },
            get sign() { reads.push("sign"); return policy.sign; },
            get initialValue() { reads.push("initialValue"); return -0; },
          });
          policy.domain = "finite";
          policy.sign = "any";
          const changes = [];
          stock.subscribeValueChange((change) => changes.push(change));

          assert.equal(stock.value, 0);
          assert.deepEqual(stock.requestValue(-0), unchanged);
          for (const invalid of [1.5, -1, Number.MAX_SAFE_INTEGER + 1]) {
            assert.throws(() => create({ initialValue: invalid, domain: "safe-integer", sign: "non-negative" }), RangeError);
            assert.throws(() => stock.requestValue(invalid), RangeError);
          }
          assert.deepEqual(stock.requestValue(2), changed);
          assert.deepEqual(changes, [{ previous: 0, current: 2 }]);
          assert.deepEqual(reads.sort(), ["domain", "initialValue", "sign"]);
          stock.dispose();

          const adjustment = create({ initialValue: -2, domain: "safe-integer" });
          assert.equal(adjustment.value, -2);
          assert.throws(() => adjustment.requestValue(Number.MIN_SAFE_INTEGER - 1), RangeError);
          assert.deepEqual(adjustment.requestValue(0), changed);
          adjustment.dispose();

          const positive = create({ initialValue: 0.5, sign: "positive" });
          assert.throws(() => positive.requestValue(0), RangeError);
          assert.deepEqual(positive.requestValue(1.5), changed);
          positive.dispose();
        }
      `);
    });

    await context.test("the positive member enforces its fixed sign on both construction paths", () => {
      check(`
        for (const create of [PositiveNumberInput.create, (options) => Component.create(PositiveNumberInputComponent, options)]) {
          for (const sign of ["any", "positive", "non-negative", null]) {
            assert.throws(() => create({ initialValue: 1, sign }), TypeError);
          }

          const field = create({ initialValue: 0.5 });
          assert.ok(field instanceof PositiveNumberInputComponent);
          assert.equal(field.identity, PositiveNumberInputComponent.identity);
          assert.equal(field.value, 0.5);
          for (const invalid of [0, -0, -1, NaN, Infinity, -Infinity]) {
            assert.throws(() => create({ initialValue: invalid }), RangeError);
            assert.throws(() => field.requestValue(invalid), RangeError);
          }
          assert.throws(() => field.requestValue("1"), TypeError);
          assert.equal(field.value, 0.5);

          field.subscribeValueChange(() => {
            assert.deepEqual(field.requestValue(0), rejected("busy"));
            field.dispose();
            assert.deepEqual(field.requestValue(0), rejected("disposed"));
          });
          assert.deepEqual(field.requestValue(1.5), changed);
          assert.equal(field.value, 1.5);
          assert.equal(field.lifecycle, "disposed");

          const count = create({ initialValue: 2, domain: "safe-integer" });
          assert.throws(() => create({ initialValue: 1.5, domain: "safe-integer" }), RangeError);
          assert.throws(() => count.requestValue(1.5), RangeError);
          assert.throws(() => count.requestValue(0), RangeError);
          assert.deepEqual(count.requestValue(3), changed);
          count.dispose();
        }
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

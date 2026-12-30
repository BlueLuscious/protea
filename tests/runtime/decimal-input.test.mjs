import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("DecimalInput confirms exact decimal strings through the packed public API", async (context) => {
  await withComponentsConsumer("protea-decimal-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { DecimalInput, DecimalInputComponent } from "@luscious-garden/protea-components/input/decimal";

        const createPaths = [
          DecimalInput.create,
          (options) => Component.create(DecimalInputComponent, options),
        ];
        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("both construction paths preserve exact magnitude and observable scale", () => {
      check(`
        const lower = "9007199254740993.01";
        const higher = "9007199254740993.02";
        assert.equal(Number(lower), Number(higher));

        for (const create of createPaths) {
          const field = create({ initialValue: lower });
          const changes = [];
          field.subscribeValueChange((change) => changes.push(change));
          assert.equal(field.value, lower);
          assert.equal(field.identity, DecimalInputComponent.identity);

          const submitted = JSON.parse(JSON.stringify({ amount: higher }));
          assert.deepEqual(field.requestValue(submitted.amount), changed);
          assert.deepEqual(field.requestValue(higher), unchanged);
          assert.deepEqual(field.requestValue("1.5"), changed);
          assert.deepEqual(field.requestValue("1.50"), changed);
          assert.deepEqual(changes, [
            { previous: lower, current: higher },
            { previous: higher, current: "1.5" },
            { previous: "1.5", current: "1.50" },
          ]);
          assert.ok(changes.every(Object.isFrozen));
          field.dispose();
        }
      `);
    });

    await context.test("options are captured once and a selected scale is enforced without padding or rounding", () => {
      check(`
        for (const create of createPaths) {
          const reads = { initialValue: 0, scale: 0, sign: 0 };
          let scale = 2;
          let sign = "non-negative";
          const field = create({
            get initialValue() { reads.initialValue++; return "-0.00"; },
            get scale() { reads.scale++; return scale; },
            get sign() { reads.sign++; return sign; },
          });
          scale = 1;
          sign = "any";
          assert.equal(field.value, "0.00");
          assert.deepEqual(field.requestValue("-0.00"), unchanged);

          for (const invalid of ["2", "2.0", "2.001", "-0.01"]) {
            assert.throws(() => field.requestValue(invalid), RangeError);
          }
          assert.throws(() => field.requestValue(2.00), TypeError);
          assert.equal(field.value, "0.00");
          assert.deepEqual(field.requestValue("2.00"), changed);
          assert.deepEqual(reads, { initialValue: 1, scale: 1, sign: 1 });
          field.dispose();

          assert.throws(() => create({ initialValue: "2", scale: 2 }), RangeError);
          assert.throws(() => create({ initialValue: "2.0", scale: 2 }), RangeError);
          const whole = create({ initialValue: "9007199254740993", scale: 0 });
          assert.throws(() => whole.requestValue("2.0"), RangeError);
          assert.deepEqual(whole.requestValue("-0"), changed);
          assert.equal(whole.value, "0");
          whole.dispose();
        }
      `);
    });

    await context.test("type errors and invalid exact-decimal strings leave the confirmed value intact", () => {
      check(`
        for (const create of createPaths) {
          for (const invalid of [undefined, null, [], {}, "options", { initialValue: null }]) {
            assert.throws(() => create(invalid), TypeError);
          }
          for (const selector of [
            { scale: -1 }, { scale: 1.5 }, { scale: "2" }, { scale: Infinity },
            { scale: Number.MAX_SAFE_INTEGER + 1 }, { sign: "negative" }, { sign: null },
          ]) {
            assert.throws(() => create({ initialValue: "1.25", ...selector }), TypeError);
          }

          const field = create({ initialValue: "1.25" });
          let changes = 0;
          field.subscribeValueChange(() => { changes++; });
          for (const invalid of [2, 2n, null, Object("1.25")]) {
            assert.throws(() => create({ initialValue: invalid }), TypeError);
            assert.throws(() => field.requestValue(invalid), TypeError);
          }
          for (const invalid of ["", "-", "01.00", "+1.25", ".5", "2.", "1e2", " 1.25", "1.25\\n", "1,25", "١.٢٥"]) {
            assert.throws(() => create({ initialValue: invalid }), RangeError);
            assert.throws(() => field.requestValue(invalid), RangeError);
          }
          assert.equal(field.value, "1.25");
          assert.equal(changes, 0);
          field.dispose();
        }
      `);
    });

    await context.test("sign restrictions use exact digits and normalise signed zero at its existing scale", () => {
      check(`
        const tiny = "0." + "0".repeat(323) + "1";
        assert.equal(Number(tiny), 0);

        for (const create of createPaths) {
          const positive = create({ initialValue: tiny, sign: "positive" });
          for (const zero of ["0", "-0", "0.00", "-0.00"]) {
            assert.throws(() => positive.requestValue(zero), RangeError);
          }
          assert.throws(() => positive.requestValue("-" + tiny), RangeError);
          assert.equal(positive.value, tiny);
          positive.dispose();

          const nonNegative = create({ initialValue: "-0.00", sign: "non-negative" });
          assert.equal(nonNegative.value, "0.00");
          assert.deepEqual(nonNegative.requestValue("0.00"), unchanged);
          assert.deepEqual(nonNegative.requestValue("-0.0"), changed);
          assert.equal(nonNegative.value, "0.0");
          assert.throws(() => nonNegative.requestValue("-" + tiny), RangeError);
          nonNegative.dispose();
        }
      `);
    });

    await context.test("observation preserves request occupation and disposal ordering", () => {
      check(`
        const field = DecimalInput.create({ initialValue: "2.00", scale: 2 });
        const other = Component.create(DecimalInputComponent, { initialValue: "4.00", scale: 2 });
        const changes = [];
        const release = field.subscribeValueChange((change) => {
          changes.push(change);
          assert.equal(field.value, change.current);
          assert.deepEqual(field.requestValue(3), rejected("busy"));
          field.dispose();
          assert.deepEqual(field.requestValue(3), rejected("disposed"));
        });
        const pending = field.subscribeValueChange(() => assert.fail("Pending observer ran after disposal"));

        assert.deepEqual(field.requestValue("3.00"), changed);
        assert.deepEqual(changes, [{ previous: "2.00", current: "3.00" }]);
        assert.equal(field.value, "3.00");
        assert.deepEqual(field.requestValue("invalid"), rejected("disposed"));
        assert.throws(() => field.subscribeValueChange(() => {}));
        assert.equal(other.value, "4.00");
        assert.equal(other.lifecycle, "active");

        release();
        release();
        pending();
        other.dispose();
      `);
    });
  });
});

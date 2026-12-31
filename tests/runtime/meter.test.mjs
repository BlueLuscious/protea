import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Meter preserves bounded readings and borrowed lifetimes through the packed public API", async (context) => {
  await withComponentsConsumer("protea-meter-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Scope } from "@luscious-garden/protea-core";
        import { Meter } from "@luscious-garden/protea-components/capabilities/meter";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures a finite signed range and requires a valid explicit initial value", () => {
      check(`
        const scope = Scope.create();
        for (const options of [
          undefined, null, [], 1, {},
          { min: "-2", max: 0, initialValue: 0 },
          { min: -2, max: "0", initialValue: 0 },
          { min: -2, max: 0 },
          { min: -2, max: 0, initialValue: undefined },
          { min: -2, max: 0, initialValue: "0" },
        ]) {
          assert.throws(() => Meter.create(scope, options), TypeError);
        }

        for (const options of [
          { min: -Infinity, max: 2, initialValue: 0 },
          { min: 0, max: Infinity, initialValue: 0 },
          { min: 0, max: NaN, initialValue: 0 },
          { min: -0, max: 0, initialValue: 0 },
          { min: 2, max: 1, initialValue: 1 },
          { min: -2, max: 0, initialValue: -2.5 },
          { min: -2, max: 0, initialValue: 0.5 },
          { min: -2, max: 0, initialValue: NaN },
        ]) {
          assert.throws(() => Meter.create(scope, options), RangeError);
        }

        const options = { min: -2.5, max: -0, initialValue: -0 };
        const meter = Meter.create(scope, options);
        const other = Meter.create(scope, { min: -2.5, max: 0, initialValue: -2.5 });
        options.min = -10;
        options.max = 10;
        options.initialValue = 5;

        assert.deepEqual([meter.min, meter.max, meter.value], [-2.5, 0, 0]);
        assert.equal("dispose" in meter, false);
        assert.throws(() => meter.report(-3), RangeError);
        assert.throws(() => meter.report(0.5), RangeError);
        assert.deepEqual(meter.report(-2.5), changed);
        assert.deepEqual(meter.report(-0), changed);
        assert.equal(meter.value, 0);
        assert.deepEqual(meter.report(0), unchanged);
        assert.equal(other.value, -2.5);
        assert.equal(scope.lifecycle, "active");
        scope.dispose();
      `);
    });

    await context.test("reports effective changes to a display and an independent warning", () => {
      check(`
        const scope = Scope.create();
        const meter = Meter.create(scope, { min: 0, max: 100, initialValue: 72 });
        const display = [];
        const warnings = [];
        const warningThreshold = 80;
        const releaseDisplay = meter.subscribeValueChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(meter.value, change.current);
          display.push(change);
        });
        const releaseWarning = meter.subscribeValueChange(({ previous, current }) => {
          const wasAboveThreshold = previous >= warningThreshold;
          const isAboveThreshold = current >= warningThreshold;
          if (wasAboveThreshold !== isAboveThreshold) {
            warnings.push([current, isAboveThreshold]);
          }
        });

        assert.deepEqual(display, []);
        assert.deepEqual(warnings, []);
        assert.deepEqual(meter.report(86), changed);
        assert.deepEqual(meter.report(86), unchanged);
        for (const value of [undefined, null, true, "90"]) {
          assert.throws(() => meter.report(value), TypeError);
        }
        for (const value of [-1, 133, NaN, Infinity, -Infinity]) {
          assert.throws(() => meter.report(value), RangeError);
        }

        assert.equal(meter.value, 86);
        assert.deepEqual(display, [{ previous: 72, current: 86 }]);
        assert.deepEqual(warnings, [[86, true]]);
        releaseDisplay();
        releaseDisplay();
        assert.deepEqual(meter.report(80), changed);
        assert.deepEqual(meter.report(64.5), changed);
        assert.deepEqual(meter.report(80), changed);
        assert.deepEqual(meter.report(100), changed);
        assert.deepEqual(display, [{ previous: 72, current: 86 }]);
        assert.deepEqual(warnings, [[86, true], [64.5, false], [80, true]]);
        scope.dispose();
        assert.doesNotThrow(releaseWarning);
      `);
    });

    await context.test("prioritises disposal and occupied delivery before report validation", () => {
      check(`
        const scope = Scope.create();
        const meter = Meter.create(scope, { min: 0, max: 10, initialValue: 4 });
        const results = [];
        let pending = false;
        meter.subscribeValueChange(({ current }) => {
          results.push(meter.report(current), meter.report("invalid"));
          scope.dispose();
          results.push(meter.report("invalid"));
        });
        const release = meter.subscribeValueChange(() => { pending = true; });

        assert.deepEqual(meter.report(7), changed);
        assert.deepEqual(results, [rejected("busy"), rejected("busy"), rejected("disposed")]);
        assert.equal(pending, false);
        assert.deepEqual([meter.min, meter.max, meter.value], [0, 10, 7]);
        assert.deepEqual(meter.report(8), rejected("disposed"));
        assert.throws(() => meter.subscribeValueChange(() => {}));
        assert.doesNotThrow(release);
      `);
    });

    await context.test("continues eligible delivery after an observer fails and retains the committed value", () => {
      check(`
        const scope = Scope.create();
        const meter = Meter.create(scope, { min: -1, max: 1, initialValue: 0 });
        const calls = [];
        const observer = ({ current }) => { calls.push(current); };
        const releaseFailure = meter.subscribeValueChange(() => {
          releaseFirst();
          meter.subscribeValueChange(() => { calls.push("late"); });
          throw new Error("observer failed");
        });
        const releaseFirst = meter.subscribeValueChange(observer);
        const releaseSecond = meter.subscribeValueChange(observer);

        assert.throws(() => meter.report(1));
        assert.equal(meter.value, 1);
        assert.deepEqual(calls, [1]);
        releaseFailure();
        releaseSecond();
        assert.deepEqual(meter.report(-1), changed);
        assert.deepEqual(calls, [1, "late"]);
        scope.dispose();
      `);
    });

    await context.test("rejects failed setup while preserving the borrowed scope", () => {
      check(`
        for (const endDuringSetup of [false, true]) {
          let release;
          let disposeCalls = 0;
          const scope = {
            lifecycle: "active",
            addCleanup(callback) {
              release = callback;
              if (endDuringSetup) {
                this.lifecycle = "disposed";
              } else {
                throw new Error("Registration failed");
              }
            },
            dispose() { disposeCalls += 1; },
          };

          assert.throws(() => Meter.create(scope, { min: 0, max: 1, initialValue: 0 }));
          assert.equal(scope.lifecycle, endDuringSetup ? "disposed" : "active");
          assert.equal(disposeCalls, 0);
          assert.equal(typeof release, "function");
          assert.doesNotThrow(release);
        }
      `);
    });
  });
});

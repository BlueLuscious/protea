import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Progress preserves determinate readings and borrowed lifetimes through the packed public API", async (context) => {
  await withComponentsConsumer("protea-progressible-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Scope } from "@luscious-garden/protea-core";
        import { Progress, progressibleResultStatuses } from "@luscious-garden/protea-components";

        const changed = { status: progressibleResultStatuses.changed };
        const unchanged = { status: progressibleResultStatuses.unchanged };
        const rejected = (reason) => ({ status: progressibleResultStatuses.rejected, reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures the range and commits fractional, full and decreasing readings before observation", () => {
      check(`
        const scope = Scope.create();
        const options = { total: 2.5, initialValue: 0.5 };
        const progress = Progress.create(scope, options);
        const other = Progress.create(scope, { total: 4 });
        options.total = 10;
        options.initialValue = 2;

        assert.equal(progress.total, 2.5);
        assert.equal(progress.value, 0.5);
        assert.equal(other.value, 0);
        assert.equal("dispose" in progress, false);

        const observations = [];
        progress.subscribeProgressChange((change) => {
          assert.equal(progress.value, change.current);
          assert.equal(Object.isFrozen(change), true);
          observations.push(change);
        });

        assert.deepEqual(observations, []);
        assert.deepEqual(progress.report(0.5), unchanged);
        assert.throws(() => progress.report(3), RangeError);
        assert.deepEqual(progress.report(2.5), changed);
        assert.deepEqual(progress.report(2.5), unchanged);
        assert.deepEqual(progress.report(1.25), changed);
        assert.deepEqual(progress.report(-0), changed);
        assert.equal(progress.value, 0);
        assert.deepEqual(progress.report(-0), unchanged);
        assert.deepEqual(observations, [
          { previous: 0.5, current: 2.5 },
          { previous: 2.5, current: 1.25 },
          { previous: 1.25, current: 0 },
        ]);

        assert.deepEqual(other.report(4), changed);
        assert.equal(progress.value, 0);
        assert.equal(observations.length, 3);
        scope.dispose();
      `);
    });

    await context.test("rejects invalid options and reports without changing a reading or ending its scope", () => {
      check(`
        const scope = Scope.create();
        for (const options of [
          undefined, null, {}, { total: undefined }, { total: "2" },
          { total: 2, initialValue: undefined }, { total: 2, initialValue: null },
        ]) {
          assert.throws(() => Progress.create(scope, options), TypeError);
        }
        for (const total of [0, -0, -1, NaN, Infinity, -Infinity]) {
          assert.throws(() => Progress.create(scope, { total }), RangeError);
        }
        for (const initialValue of [-1, 3, NaN, Infinity, -Infinity]) {
          assert.throws(() => Progress.create(scope, { total: 2, initialValue }), RangeError);
        }

        const progress = Progress.create(scope, { total: 2, initialValue: -0 });
        assert.equal(progress.value, 0);
        assert.throws(() => progress.subscribeProgressChange(null), TypeError);
        const observations = [];
        progress.subscribeProgressChange((change) => { observations.push(change); });

        for (const reading of [undefined, null, true, "1"]) {
          assert.throws(() => progress.report(reading), TypeError);
        }
        for (const reading of [-1, 3, NaN, Infinity, -Infinity]) {
          assert.throws(() => progress.report(reading), RangeError);
        }

        assert.equal(scope.lifecycle, "active");
        assert.equal(progress.value, 0);
        assert.deepEqual(observations, []);
        assert.deepEqual(progress.report(1), changed);

        scope.dispose();
        assert.throws(() => Progress.create(scope, { total: 2 }));
      `);
    });

    await context.test("keeps ordered delivery and independent release with registration changes", () => {
      check(`
        const scope = Scope.create();
        const progress = Progress.create(scope, { total: 4 });
        const calls = [];
        let added = false;
        const duplicate = () => { calls.push("duplicate"); };
        progress.subscribeProgressChange(() => {
          calls.push("first");
          releaseOne();
          if (!added) {
            added = true;
            progress.subscribeProgressChange(() => { calls.push("later"); });
          }
        });
        const releaseOne = progress.subscribeProgressChange(duplicate);
        const releaseOther = progress.subscribeProgressChange(duplicate);
        assert.deepEqual(calls, []);

        assert.deepEqual(progress.report(1), changed);
        assert.deepEqual(calls, ["first", "duplicate"]);
        calls.length = 0;
        releaseOther();
        releaseOther();
        assert.deepEqual(progress.report(2), changed);
        assert.deepEqual(calls, ["first", "later"]);

        scope.dispose();
        assert.doesNotThrow(releaseOne);
      `);
    });

    await context.test("checks disposal before occupation and occupation before validation", () => {
      check(`
        const scope = Scope.create();
        const progress = Progress.create(scope, { total: 2 });
        const results = [];
        let pending = 0;
        progress.subscribeProgressChange(({ current }) => {
          results.push(progress.report(current), progress.report("invalid"), progress.report(2));
          scope.dispose();
          results.push(progress.report("invalid"));
        });
        const release = progress.subscribeProgressChange(() => { pending += 1; });

        assert.deepEqual(progress.report(1), changed);
        assert.deepEqual(results, [rejected("busy"), rejected("busy"), rejected("busy"), rejected("disposed")]);
        assert.equal(pending, 0);
        assert.equal(progress.value, 1);
        assert.equal(progress.total, 2);
        assert.deepEqual(progress.report(1), rejected("disposed"));
        assert.throws(() => progress.subscribeProgressChange(() => {}));
        assert.doesNotThrow(release);
      `);
    });

    await context.test("attempts eligible observers after failures and makes the committed reading available", () => {
      check(`
        const scope = Scope.create();
        const progress = Progress.create(scope, { total: 3 });
        const values = [];
        const releaseFirst = progress.subscribeProgressChange(() => { throw undefined; });
        const releaseSecond = progress.subscribeProgressChange(() => { throw 0; });
        progress.subscribeProgressChange(({ current }) => { values.push(current); });

        assert.throws(() => progress.report(1));
        assert.equal(progress.value, 1);
        assert.deepEqual(values, [1]);
        releaseFirst();
        releaseSecond();
        assert.deepEqual(progress.report(2), changed);
        assert.deepEqual(values, [1, 2]);
        scope.dispose();
      `);
    });

    await context.test("failed cleanup registration preserves the borrowed scope", () => {
      check(`
        let release;
        let disposeCalls = 0;
        const scope = {
          lifecycle: "active",
          addCleanup(callback) {
            release = callback;
            throw new Error("Registration failed");
          },
          dispose() { disposeCalls += 1; },
        };

        assert.throws(() => Progress.create(scope, { total: 2 }));
        assert.equal(scope.lifecycle, "active");
        assert.equal(disposeCalls, 0);
        assert.equal(typeof release, "function");
        assert.doesNotThrow(release);
      `);
    });
  });
});

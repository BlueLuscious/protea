import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("DiscoverableProgress observes discovery and bounded readings through the packed public API", async (context) => {
  await withComponentsConsumer("protea-discoverable-progress-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Scope } from "@luscious-garden/protea-core";
        import { progressibleResultStatuses } from "@luscious-garden/protea-components/capabilities/progress";
        import {
          DiscoverableProgress,
          discoverableProgressRejectionReasons,
          progressReadingModes,
        } from "@luscious-garden/protea-components/capabilities/progress/discoverable";

        const changed = { status: progressibleResultStatuses.changed };
        const unchanged = { status: progressibleResultStatuses.unchanged };
        const rejected = (reason) => ({ status: progressibleResultStatuses.rejected, reason });
        const determinate = (value, total) => ({ mode: progressReadingModes.determinate, value, total });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("publishes known zero and later readings through the original subscription", () => {
      check(`
        const scope = Scope.create();
        const progress = DiscoverableProgress.create(scope);
        const other = DiscoverableProgress.create(scope);
        const initial = progress.reading;
        assert.deepEqual(initial, { mode: progressReadingModes.indeterminate });
        assert.equal(Object.isFrozen(initial), true);
        assert.equal("dispose" in progress, false);

        const observations = [];
        progress.subscribeProgressChange((change) => {
          assert.equal(change.current, progress.reading);
          assert.equal(Object.isFrozen(change), true);
          assert.equal(Object.isFrozen(change.current), true);
          observations.push(change);
        });

        assert.deepEqual(observations, []);
        assert.deepEqual(progress.discoverTotal(120), changed);
        const knownZero = progress.reading;
        assert.deepEqual(knownZero, determinate(0, 120));
        assert.equal(observations[0].previous, initial);
        assert.equal(observations[0].current, knownZero);
        assert.deepEqual(progress.report(30.5), changed);
        assert.deepEqual(progress.report(120), changed);
        const completed = progress.reading;
        assert.deepEqual(progress.report(120), unchanged);
        assert.equal(progress.reading, completed);
        assert.deepEqual(progress.report(-0), changed);
        assert.deepEqual(progress.report(0), unchanged);

        assert.deepEqual(observations, [
          { previous: initial, current: determinate(0, 120) },
          { previous: determinate(0, 120), current: determinate(30.5, 120) },
          { previous: determinate(30.5, 120), current: determinate(120, 120) },
          { previous: determinate(120, 120), current: determinate(0, 120) },
        ]);
        assert.deepEqual(other.reading, initial);
        scope.dispose();
      `);
    });

    await context.test("validates discovery atomically and captures an already measured value in one change", () => {
      check(`
        const scope = Scope.create();
        const progress = DiscoverableProgress.create(scope);
        const initial = progress.reading;
        const observations = [];
        progress.subscribeProgressChange((change) => { observations.push(change.current); });

        for (const value of [0, "invalid"]) {
          assert.deepEqual(progress.report(value), rejected(discoverableProgressRejectionReasons.totalUnknown));
        }

        for (const total of [undefined, null, "12"]) {
          assert.throws(() => progress.discoverTotal(total), TypeError);
        }

        for (const total of [0, -1, NaN, Infinity]) {
          assert.throws(() => progress.discoverTotal(total), RangeError);
        }

        assert.throws(() => progress.discoverTotal(12, "3"), TypeError);
        for (const value of [-1, 13, NaN, Infinity]) {
          assert.throws(() => progress.discoverTotal(12, value), RangeError);
        }

        assert.equal(progress.reading, initial);
        assert.deepEqual(observations, []);
        assert.deepEqual(progress.discoverTotal(12, 2.5), changed);
        const discovered = progress.reading;
        assert.deepEqual(discovered, determinate(2.5, 12));
        assert.deepEqual(progress.discoverTotal(12), rejected(discoverableProgressRejectionReasons.totalAlreadyKnown));
        assert.deepEqual(progress.discoverTotal("invalid"), rejected(discoverableProgressRejectionReasons.totalAlreadyKnown));
        assert.throws(() => progress.report("invalid"), TypeError);
        for (const value of [-1, 13, NaN, Infinity]) {
          assert.throws(() => progress.report(value), RangeError);
        }

        assert.equal(scope.lifecycle, "active");
        assert.equal(progress.reading, discovered);
        assert.deepEqual(observations, [determinate(2.5, 12)]);
        scope.dispose();
      `);
    });

    await context.test("prioritises disposal and occupied delivery across both operations", () => {
      check(`
        const scope = Scope.create();
        const progress = DiscoverableProgress.create(scope);
        const results = [];
        let pending = false;

        progress.subscribeProgressChange(() => {
          results.push(progress.report("invalid"), progress.discoverTotal("invalid"));
          scope.dispose();
          results.push(progress.report("invalid"), progress.discoverTotal("invalid"));
        });
        const release = progress.subscribeProgressChange(() => { pending = true; });

        assert.deepEqual(progress.discoverTotal(2, 1), changed);
        assert.deepEqual(results, [rejected("busy"), rejected("busy"), rejected("disposed"), rejected("disposed")]);
        assert.equal(pending, false);
        assert.deepEqual(progress.reading, determinate(1, 2));
        assert.deepEqual(progress.report(2), rejected("disposed"));
        assert.throws(() => progress.subscribeProgressChange(() => {}));
        assert.doesNotThrow(release);
      `);
    });

    await context.test("retains commitment across failed notification and releases registrations independently", () => {
      check(`
        const scope = Scope.create();
        const progress = DiscoverableProgress.create(scope);
        const calls = [];
        const observer = ({ current }) => { calls.push(current.value); };
        const releaseFailure = progress.subscribeProgressChange(() => {
          releaseFirst();
          progress.subscribeProgressChange(() => { calls.push("late"); });
          throw new Error("observer failed");
        });
        const releaseFirst = progress.subscribeProgressChange(observer);
        const releaseSecond = progress.subscribeProgressChange(observer);

        assert.throws(() => progress.discoverTotal(3));
        assert.deepEqual(progress.reading, determinate(0, 3));
        assert.deepEqual(calls, [0]);
        assert.deepEqual(progress.discoverTotal(3), rejected(discoverableProgressRejectionReasons.totalAlreadyKnown));

        releaseFailure();
        releaseSecond();
        releaseSecond();
        assert.deepEqual(progress.report(2), changed);
        assert.deepEqual(calls, [0, "late"]);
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

          assert.throws(() => DiscoverableProgress.create(scope));
          assert.equal(scope.lifecycle, endDuringSetup ? "disposed" : "active");
          assert.equal(disposeCalls, 0);
          assert.equal(typeof release, "function");
          assert.doesNotThrow(release);
        }
      `);
    });
  });
});

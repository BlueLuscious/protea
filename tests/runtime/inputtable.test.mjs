import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Inputting owns confirmed values and observations on borrowed scopes through the packed public API", async (context) => {
  await withComponentsConsumer("protea-inputtable-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component, ComponentBase, Scope } from "@luscious-garden/protea-core";
        import { Inputting, inputtableResultStatuses } from "@luscious-garden/protea-components/capabilities/inputting";

        const changed = { status: inputtableResultStatuses.changed };
        const unchanged = { status: inputtableResultStatuses.unchanged };
        const rejected = (reason) => ({ status: inputtableResultStatuses.rejected, reason });
        const acceptsVolume = (candidate) => typeof candidate === "number" &&
          Number.isSafeInteger(candidate) && candidate >= 0 && candidate <= 100;
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("captures options once and consults the live rule for every eligible request", () => {
      check(`
        assert.equal(Object.isFrozen(Inputting), true);
        assert.equal(Object.isFrozen(inputtableResultStatuses), true);
        assert.deepEqual(inputtableResultStatuses, { changed: "changed", unchanged: "unchanged", rejected: "rejected" });

        const scope = Scope.create();
        let initialValue = 50;
        let initialReads = 0;
        let predicateReads = 0;
        let allowed = true;
        const admissions = [];
        function predicate(candidate) {
          assert.equal(this, undefined);
          admissions.push(candidate);
          return allowed && acceptsVolume(candidate);
        }

        let accepts = predicate;
        const options = {
          get initialValue() { initialReads += 1; return initialValue; },
          get accepts() { predicateReads += 1; return accepts; },
        };
        const { create } = Inputting;
        const editable = create(scope, options);
        initialValue = 10;
        accepts = () => { throw new Error("unexpected replacement predicate"); };

        assert.equal(editable.value, 50);
        assert.equal("dispose" in editable, false);
        assert.equal("lifecycle" in editable, false);
        assert.equal(Object.isFrozen(options), false);
        const changes = [];
        editable.subscribeValueChange((change) => {
          assert.equal(editable.value, change.current);
          assert.equal(Object.isFrozen(change), true);
          changes.push(change);
        });
        assert.deepEqual(changes, []);
        assert.deepEqual(editable.requestValue(75), changed);
        assert.deepEqual(editable.requestValue(75), unchanged);
        allowed = false;
        assert.deepEqual(editable.requestValue(75), rejected("denied"));
        allowed = true;
        assert.deepEqual(editable.requestValue(120), rejected("denied"));
        assert.deepEqual(editable.requestValue("75"), rejected("denied"));
        assert.equal(editable.value, 75);
        assert.deepEqual(admissions, [50, 75, 75, 75, 120, "75"]);
        assert.deepEqual(changes, [{ previous: 50, current: 75 }]);
        assert.equal(initialReads, 1);
        assert.equal(predicateReads, 1);
        scope.dispose();
      `);
    });

    await context.test("validates the scope before reading options and leaves other acquisitions active on failure", () => {
      check(`
        const scope = Scope.create();
        const existing = Inputting.create(scope, { initialValue: 50, accepts: acceptsVolume });
        for (const invalid of [undefined, null, false, 0, "options", [], () => true, {},
          { initialValue: 50, accepts: null }, { initialValue: 50, accepts: true }]) {
          assert.throws(() => Inputting.create(scope, invalid), TypeError);
          assert.equal(scope.lifecycle, "active");
        }
        assert.throws(() => Inputting.create(scope, { initialValue: 120, accepts: acceptsVolume }), RangeError);
        assert.throws(() => Inputting.create(scope, { initialValue: "50", accepts: acceptsVolume }), RangeError);
        const failure = new Error("initial predicate failed");
        assert.throws(() => Inputting.create(scope, {
          initialValue: 50,
          accepts() { throw failure; },
        }), (error) => error === failure);
        assert.equal(scope.lifecycle, "active");
        assert.deepEqual(existing.requestValue(75), changed);
        scope.dispose();

        let reads = 0;
        const options = { get initialValue() { reads += 1; return 50; }, accepts: acceptsVolume };
        for (const invalid of [scope, undefined, null, {}, { lifecycle: "active" }]) {
          assert.throws(() => Inputting.create(invalid, options), TypeError);
        }
        assert.equal(reads, 0);

        const ending = Scope.create();
        let guardCalls = 0;
        assert.throws(() => Inputting.create(ending, {
          get initialValue() { ending.dispose(); return 50; },
          accepts: () => { guardCalls += 1; return true; },
        }));
        assert.equal(guardCalls, 0);

        const disposedDuringInitial = Scope.create();
        assert.throws(() => Inputting.create(disposedDuringInitial, {
          initialValue: 50,
          accepts() { disposedDuringInitial.dispose(); return true; },
        }));
        assert.equal(disposedDuringInitial.lifecycle, "disposed");
      `);
    });

    await context.test("only supported primitives reach the predicate and malformed results leave confirmed values intact", () => {
      check(`
        const scope = Scope.create();
        let admissions = 0;
        const accepts = () => { admissions += 1; return true; };
        const editable = Inputting.create(scope, { initialValue: 50, accepts });
        let notifications = 0;
        editable.subscribeValueChange(() => { notifications += 1; });
        for (const invalid of [undefined, null, false, 5n, {}, [], Symbol(), () => {}, Object(5), Object("text")]) {
          assert.throws(() => Inputting.create(scope, { initialValue: invalid, accepts }), TypeError);
          assert.throws(() => editable.requestValue(invalid), TypeError);
        }
        assert.equal(admissions, 1);
        assert.equal(notifications, 0);
        assert.throws(() => editable.subscribeValueChange(null), TypeError);

        let outcome = true;
        let throwable;
        const guarded = Inputting.create(scope, { initialValue: 50, accepts() {
          if (throwable) throw throwable;
          return outcome;
        } });
        guarded.subscribeValueChange(() => { notifications += 1; });
        for (const invalid of [undefined, null, 0, "true", {}, [], new Boolean(true), Promise.resolve(false)]) {
          outcome = invalid;
          assert.throws(() => Inputting.create(scope, { initialValue: 50, accepts: () => invalid }), TypeError);
          assert.throws(() => guarded.requestValue(75), TypeError);
          assert.equal(guarded.value, 50);
        }
        throwable = new Error("predicate failed");
        assert.throws(() => guarded.requestValue(75), (error) => error === throwable);
        throwable = undefined;
        outcome = true;
        assert.equal(notifications, 0);
        assert.equal(guarded.value, 50);
        assert.deepEqual(guarded.requestValue(75), changed);
        assert.equal(notifications, 1);
        scope.dispose();
      `);
    });

    await context.test("retains exact admitted candidates and compares numeric values with Object.is", () => {
      check(String.raw`
        const scope = Scope.create();
        const number = Inputting.create(scope, { initialValue: NaN, accepts: (value) => typeof value === "number" });
        const changes = [];
        number.subscribeValueChange((change) => {
          assert.ok(Object.is(number.value, change.current));
          assert.ok(Object.isFrozen(change));
          changes.push(change);
        });
        assert.deepEqual(number.requestValue(NaN), unchanged);
        assert.deepEqual(number.requestValue(-0), changed);
        assert.deepEqual(number.requestValue(0), changed);
        assert.deepEqual(number.requestValue(0), unchanged);
        assert.deepEqual(number.requestValue(Infinity), changed);
        assert.deepEqual(number.requestValue(Infinity), unchanged);
        assert.deepEqual(changes, [
          { previous: NaN, current: -0 },
          { previous: -0, current: 0 },
          { previous: 0, current: Infinity },
        ]);

        const text = Inputting.create(scope, { initialValue: "caf\u00e9", accepts: (value) => typeof value === "string" });
        assert.deepEqual(text.requestValue("caf\u00e9"), unchanged);
        assert.deepEqual(text.requestValue("cafe\u0301"), changed);
        assert.equal(text.value, "cafe\u0301");
        assert.deepEqual(text.requestValue("  title\r\nbody  "), changed);
        assert.equal(text.value, "  title\r\nbody  ");
        scope.dispose();
      `);
    });

    await context.test("reentrant requests from the predicate and observers receive busy before validation", () => {
      check(`
        const scope = Scope.create();
        let editable;
        let admissions = 0;
        editable = Inputting.create(scope, { initialValue: 50, accepts(next) {
          admissions += 1;
          if (editable) {
            assert.equal(editable.value, 50);
            assert.deepEqual(editable.requestValue(60), rejected("busy"));
            assert.deepEqual(editable.requestValue(null), rejected("busy"));
          }
          return acceptsVolume(next);
        } });
        const changes = [];
        editable.subscribeValueChange((change) => {
          assert.equal(editable.value, 75);
          assert.deepEqual(editable.requestValue(75), rejected("busy"));
          assert.deepEqual(editable.requestValue(null), rejected("busy"));
          changes.push(change);
        });
        assert.deepEqual(editable.requestValue(75), changed);
        assert.equal(admissions, 2);
        assert.deepEqual(changes, [{ previous: 50, current: 75 }]);
        scope.dispose();
      `);
    });

    await context.test("disposal during a valid predicate wins over acceptance or refusal and retains the prior value", () => {
      check(`
        for (const accepted of [true, false]) {
          const scope = Scope.create();
          let editable;
          editable = Inputting.create(scope, { initialValue: 50, accepts(next) {
            if (!editable) return true;
            scope.dispose();
            assert.deepEqual(editable.requestValue(null), rejected("disposed"));
            return accepted;
          } });
          let notifications = 0;
          const release = editable.subscribeValueChange(() => { notifications += 1; });
          assert.deepEqual(editable.requestValue(75), rejected("disposed"));
          assert.equal(editable.value, 50);
          assert.equal(notifications, 0);
          assert.deepEqual(editable.requestValue(null), rejected("disposed"));
          assert.throws(() => editable.subscribeValueChange(() => {}));
          release();
          release();
        }
        const scope = Scope.create();
        const editable = Inputting.create(scope, { initialValue: 50, accepts(next) {
          if (next === 50) return true;
          scope.dispose();
          return Promise.resolve(true);
        } });
        assert.throws(() => editable.requestValue(75), TypeError);
        assert.equal(editable.value, 50);
        assert.deepEqual(editable.requestValue(75), rejected("disposed"));
      `);
    });

    await context.test("failed observations preserve commitment and eligible delivery, with independent releases", () => {
      check(`
        const scope = Scope.create();
        const editable = Inputting.create(scope, { initialValue: 50, accepts: acceptsVolume });
        const calls = [];
        let releaseRemoved;
        let releaseLate;
        const releaseFailed = editable.subscribeValueChange(({ current }) => {
          calls.push(["failed", current]);
          releaseRemoved();
          releaseLate = editable.subscribeValueChange(({ current }) => { calls.push(["late", current]); });
          throw undefined;
        });
        releaseRemoved = editable.subscribeValueChange(() => { calls.push(["removed"]); });
        const observer = ({ current }) => { calls.push(["observed", current]); };
        const releaseFirst = editable.subscribeValueChange(observer);
        const releaseSecond = editable.subscribeValueChange(observer);
        assert.throws(() => editable.requestValue(75));
        assert.equal(editable.value, 75);
        assert.deepEqual(calls, [["failed", 75], ["observed", 75], ["observed", 75]]);
        releaseFailed();
        releaseFirst();
        releaseFirst();
        assert.deepEqual(editable.requestValue(80), changed);
        assert.deepEqual(calls.slice(3), [["observed", 80], ["late", 80]]);
        releaseSecond();
        releaseLate();
        scope.dispose();
      `);
    });

    await context.test("disposal during notification cancels later turns and preserves the terminal value", () => {
      check(`
        const scope = Scope.create();
        const editable = Inputting.create(scope, { initialValue: 50, accepts: acceptsVolume });
        const calls = [];
        const release = editable.subscribeValueChange((change) => {
          calls.push(change);
          scope.dispose();
          assert.deepEqual(editable.requestValue(0), rejected("disposed"));
        });
        const releasePending = editable.subscribeValueChange(() => { calls.push("pending"); });
        assert.deepEqual(editable.requestValue(75), changed);
        assert.equal(editable.value, 75);
        assert.deepEqual(calls, [{ previous: 50, current: 75 }]);
        assert.deepEqual(editable.requestValue(75), rejected("disposed"));
        assert.throws(() => editable.subscribeValueChange(() => {}));
        release();
        release();
        releasePending();
      `);
    });

    await context.test("failed and invalidated cleanup acquisition publish no capability and preserve borrowed owners", () => {
      check(`
        const scope = Scope.create();
        const existing = Inputting.create(scope, { initialValue: 50, accepts: acceptsVolume });
        let retained;
        let borrowedDisposals = 0;
        const failure = new Error("cleanup registration failed");
        const borrowed = {
          get lifecycle() { return scope.lifecycle; },
          addCleanup(release) { retained = release; scope.addCleanup(release); throw failure; },
          dispose() { borrowedDisposals += 1; },
        };
        const options = { initialValue: 50, accepts: acceptsVolume };
        let published;
        assert.throws(() => { published = Inputting.create(borrowed, options); }, (error) => error === failure);
        assert.equal(published, undefined);
        assert.equal(scope.lifecycle, "active");
        assert.equal(borrowedDisposals, 0);
        assert.doesNotThrow(() => { retained(); retained(); });
        assert.deepEqual(existing.requestValue(75), changed);

        const ended = {
          get lifecycle() { return scope.lifecycle; },
          addCleanup(release) { scope.addCleanup(release); release(); },
          dispose() { borrowedDisposals += 1; },
        };
        assert.throws(() => { published = Inputting.create(ended, options); });
        assert.equal(published, undefined);
        assert.equal(scope.lifecycle, "active");
        assert.deepEqual(existing.requestValue(80), changed);
        assert.equal(borrowedDisposals, 0);

        const ending = Scope.create();
        const endingBorrow = {
          get lifecycle() { return ending.lifecycle; },
          addCleanup(release) { ending.addCleanup(release); ending.dispose(); },
          dispose() { borrowedDisposals += 1; },
        };
        assert.throws(() => { published = Inputting.create(endingBorrow, options); });
        assert.equal(published, undefined);
        assert.equal(ending.lifecycle, "disposed");
        assert.equal(borrowedDisposals, 0);
        assert.doesNotThrow(() => scope.dispose());
      `);
    });

    await context.test("a shared borrowed scope retains independent state, guards and observations", () => {
      check(`
        const scope = Scope.create();
        const independentScope = Scope.create();
        const second = Inputting.create(scope, { initialValue: 50, accepts: acceptsVolume });
        const independent = Inputting.create(independentScope, { initialValue: 50, accepts: acceptsVolume });
        const first = Inputting.create(scope, { initialValue: 50, accepts(next) {
          if (next !== 50) assert.deepEqual(second.requestValue(80), changed);
          return next === 50;
        } });
        const calls = [];
        first.subscribeValueChange(() => { calls.push("first"); });
        second.subscribeValueChange(() => { calls.push("second"); });
        independent.subscribeValueChange(() => { calls.push("independent"); });
        assert.deepEqual(first.requestValue(75), rejected("denied"));
        assert.deepEqual(calls, ["second"]);
        assert.equal(first.value, 50);
        assert.equal(second.value, 80);

        scope.dispose();
        assert.deepEqual(first.requestValue(75), rejected("disposed"));
        assert.deepEqual(second.requestValue(75), rejected("disposed"));
        assert.deepEqual(independent.requestValue(75), changed);
        assert.deepEqual(calls, ["second", "independent"]);
        independentScope.dispose();
      `);
    });

    await context.test("a custom Core volume component composes the capability into an owned instance", () => {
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
        const first = Component.create(Volume, { initialValue: 50 });
        const second = Component.create(Volume, { initialValue: 25 });
        assert.equal(first.identity, Volume.identity);
        assert.ok(first instanceof Volume);
        assert.ok(second instanceof Volume);
        assert.equal(second.identity, Volume.identity);
        assert.equal(first.unit, "percent");
        assert.equal(second.unit, "percent");
        const { requestValue, subscribeValueChange, dispose } = first;
        const changes = [];
        const release = subscribeValueChange((change) => { changes.push(change); });
        assert.deepEqual(requestValue(75), changed);
        assert.deepEqual(requestValue(75), unchanged);
        assert.deepEqual(requestValue(120), rejected("denied"));
        assert.equal(first.value, 75);
        assert.equal(second.value, 25);
        dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(first.value, 75);
        assert.deepEqual(requestValue(100), rejected("disposed"));
        assert.deepEqual(changes, [{ previous: 50, current: 75 }]);
        release();
        assert.equal(second.lifecycle, "active");
        assert.deepEqual(second.requestValue(60), changed);
        second.dispose();
      `);
    });
  });
});

import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("TextInput preserves an exact observable string through the packed public API", async (context) => {
  await withComponentsConsumer("protea-text-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { TextInput, TextInputComponent } from "@luscious-garden/protea-components/input/text";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("both creation paths share an identity and own independent state and lifetimes", () => {
      check(String.raw`
        const initialValue = "  title\r\nbody\rnotes\ncaf\u00e9\u{1f4dd}\t\u0000  ";
        assert.equal(Object.isFrozen(TextInput), true);
        assert.deepEqual(Reflect.ownKeys(TextInput), ["create"]);
        assert.throws(() => Reflect.construct(TextInput, []), TypeError);
        const { create } = TextInput;
        const { identity } = TextInputComponent;
        const first = create({ initialValue });
        const second = Component.create(TextInputComponent, { initialValue });
        assert.equal(Object.isFrozen(TextInputComponent), true);
        assert.equal(identity, TextInputComponent.identity);
        assert.equal(first.identity, identity);
        assert.ok(first instanceof TextInputComponent);
        assert.ok(second instanceof TextInputComponent);
        assert.equal(second.identity, identity);
        assert.notEqual(first, second);
        assert.equal(first.value, initialValue);
        assert.equal(second.value, initialValue);

        const { requestValue, dispose } = first;
        const secondChanges = [];
        second.subscribeValueChange((change) => { secondChanges.push(change); });
        assert.deepEqual(requestValue("changed"), changed);
        assert.equal(first.value, "changed");
        assert.equal(second.value, initialValue);
        assert.deepEqual(secondChanges, []);

        dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(first.value, "changed");
        assert.equal(second.lifecycle, "active");
        assert.deepEqual(second.requestValue(""), changed);
        assert.deepEqual(secondChanges, [{ previous: initialValue, current: "" }]);
        second.dispose();
      `);
    });

    await context.test("initial state capture cannot revive a disposed construction scope", () => {
      check(`
        let scope;
        class EndingInput extends TextInputComponent {
          static identity = Object.freeze({ name: "ending-input" });

          constructor(context) {
            scope = context.scope;
            super(context);
          }
        }
        const options = { get initialValue() {
          scope.dispose();
          return "valid";
        } };
        assert.throws(() => Component.create(EndingInput, options), TypeError);
        assert.equal(scope.lifecycle, "disposed");
      `);
    });

    await context.test("initial values default when absent, are captured once, and require primitive strings", () => {
      check(`
        const { create } = TextInput;
        const defaults = [create(), create(undefined), create({}), create({ initialValue: undefined }),
          Component.create(TextInputComponent, undefined)];
        for (const field of defaults) {
          assert.equal(field.value, "");
          field.dispose();
        }

        let reads = 0;
        let authored = "captured";
        const options = { get initialValue() { reads += 1; return authored; } };
        const field = create(options);
        authored = "later";
        assert.equal(Object.isFrozen(options), false);
        assert.equal(field.value, "captured");
        assert.deepEqual(field.requestValue("captured"), unchanged);
        assert.equal(reads, 1);

        for (const invalid of [null, [], false, 0, "options", Symbol(), () => {}]) {
          assert.throws(() => create(invalid), TypeError);
        }
        for (const invalid of [null, 0, false, {}, [], Symbol(), () => {}, Object("boxed")]) {
          assert.throws(() => create({ initialValue: invalid }), TypeError);
          assert.throws(() => field.requestValue(invalid), TypeError);
        }
        assert.throws(() => field.requestValue(undefined), TypeError);
        assert.throws(() => field.subscribeValueChange(null), TypeError);
        const failure = new Error("initial value read failed");
        assert.throws(() => create({ get initialValue() { throw failure; } }), (error) => error === failure);
        assert.equal(field.lifecycle, "active");
        assert.equal(field.value, "captured");
        field.dispose();
      `);
    });

    await context.test("exact changes commit before synchronous delivery and busy precedes validation", () => {
      check(String.raw`
        const field = TextInput.create({ initialValue: "caf\u00e9" });
        const { requestValue, subscribeValueChange } = field;
        const combined = "caf\u00e9";
        const decomposed = "cafe\u0301";
        const multiline = "  first\r\nsecond\rthird\n  ";
        const snapshots = [];
        const observe = (change) => {
          assert.equal(field.value, change.current);
          assert.equal(Object.isFrozen(change), true);
          assert.deepEqual(requestValue(change.current), rejected("busy"));
          assert.deepEqual(requestValue(null), rejected("busy"));
          snapshots.push(change);
        };
        const release = subscribeValueChange(observe);
        const releaseDuplicate = subscribeValueChange(observe);
        assert.deepEqual(snapshots, []);
        assert.deepEqual(requestValue(combined), unchanged);
        assert.deepEqual(snapshots, []);

        assert.deepEqual(requestValue(decomposed), changed);
        assert.deepEqual(snapshots, [
          { previous: combined, current: decomposed },
          { previous: combined, current: decomposed },
        ]);
        release();
        release();

        assert.deepEqual(requestValue(multiline), changed);
        assert.deepEqual(requestValue(multiline), unchanged);
        assert.equal(field.value, multiline);
        assert.equal(snapshots.length, 3);
        assert.deepEqual(snapshots[2], { previous: decomposed, current: multiline });
        releaseDuplicate();
        field.dispose();
      `);
    });

    await context.test("late registrations wait and failure preserves commitment and eligible delivery", () => {
      check(`
        const field = TextInput.create();
        const events = [];
        let releaseRemoved;
        let releaseLate;
        const releaseFailure = field.subscribeValueChange((change) => {
          events.push(["failed", change.current]);
          releaseRemoved();
          releaseLate = field.subscribeValueChange(({ current }) => { events.push(["late", current]); });
          throw undefined;
        });
        releaseRemoved = field.subscribeValueChange(() => { events.push(["removed"]); });
        const releaseObserver = field.subscribeValueChange(({ current }) => {
          events.push(["observed", current]);
        });

        assert.throws(() => field.requestValue("committed"));
        assert.equal(field.value, "committed");
        assert.deepEqual(events, [["failed", "committed"], ["observed", "committed"]]);

        releaseFailure();
        assert.deepEqual(field.requestValue("next"), changed);
        assert.deepEqual(events.slice(2), [["observed", "next"], ["late", "next"]]);
        releaseObserver();
        releaseLate();
        field.dispose();
      `);
    });

    await context.test("disposal cancels pending delivery and leaves a committed value readable", () => {
      check(`
        const field = TextInput.create({ initialValue: "first" });
        const events = [];
        const release = field.subscribeValueChange((change) => {
          events.push(change);
          field.dispose();
          assert.deepEqual(field.requestValue(0), rejected("disposed"));
        });
        const releasePending = field.subscribeValueChange(() => { events.push("pending"); });

        assert.deepEqual(field.requestValue("final"), changed);
        assert.equal(field.value, "final");
        assert.equal(field.lifecycle, "disposed");
        assert.deepEqual(field.requestValue("final"), rejected("disposed"));
        assert.throws(() => field.subscribeValueChange(() => {}));
        assert.deepEqual(events, [{ previous: "first", current: "final" }]);
        release();
        release();
        releasePending();
      `);
    });
  });
});

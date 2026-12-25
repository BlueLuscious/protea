import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("Dialog owns opening, interaction outcomes and lifetime through the packed public API", async (context) => {
  await withComponentsConsumer("protea-dialog-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { Dialog as RootDialog } from "@luscious-garden/protea-components";
        import { Dialog, DialogComponent } from "@luscious-garden/protea-components/dialog";
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("family and Core creation give independent owners and the default supports payload-free completion", () => {
      check(`
        assert.equal(RootDialog, Dialog);
        assert.equal(Object.isFrozen(Dialog), true);
        const { create } = Dialog;
        const confirmation = create();
        const explicit = Component.create(DialogComponent, undefined);
        assert.notEqual(confirmation, explicit);
        assert.deepEqual(DialogComponent.identity, { namespace: "protea", name: "dialog" });
        for (const dialog of [confirmation, explicit]) {
          assert.ok(dialog instanceof DialogComponent);
          assert.equal(dialog.identity, DialogComponent.identity);
          assert.equal(dialog.lifecycle, "active");
          assert.equal(dialog.isOpen, false);
          assert.equal(dialog.outcome, undefined);
        }

        const { open, complete } = confirmation;
        assert.deepEqual(open(), { status: "changed" });
        assert.deepEqual(complete(), { status: "changed" });
        assert.deepEqual(confirmation.outcome, { kind: "completed", value: undefined });
        assert.equal(explicit.isOpen, false);
        assert.equal(explicit.outcome, undefined);

        confirmation.dispose();
        assert.deepEqual(confirmation.outcome, { kind: "completed", value: undefined });
        assert.equal(explicit.lifecycle, "active");
        assert.deepEqual(explicit.open(), { status: "changed" });
        assert.deepEqual(explicit.close(), { status: "changed" });
        assert.deepEqual(explicit.outcome, { kind: "cancelled" });
        explicit.dispose();
      `);
    });

    await context.test("committed editor results agree across observers and readback, and new openings clear them", () => {
      check(`
        const dialog = Dialog.create();
        const first = [];
        const second = [];
        dialog.subscribeOpenChange((change) => {
          assert.equal(dialog.isOpen, change.current);
          assert.equal(dialog.outcome, change.outcome);
          first.push(change);
        });
        dialog.subscribeOpenChange((change) => { second.push(change); });
        assert.deepEqual(first, []);
        assert.deepEqual(second, []);

        const saved = { action: "saved", value: "new-name" };
        const discarded = { action: "discarded" };
        assert.deepEqual(dialog.open(), { status: "changed" });
        assert.deepEqual(dialog.open(), { status: "unchanged" });
        assert.deepEqual(dialog.complete(saved), { status: "changed" });
        const savedOutcome = dialog.outcome;
        assert.equal(savedOutcome.value, saved);
        for (const result of [dialog.close(), dialog.complete(discarded), dialog.reconcileClose()]) {
          assert.deepEqual(result, { status: "unchanged" });
        }
        assert.equal(dialog.outcome, savedOutcome);

        assert.deepEqual(dialog.open(), { status: "changed" });
        assert.equal(dialog.outcome, undefined);
        assert.deepEqual(dialog.complete(discarded), { status: "changed" });
        assert.equal(dialog.outcome.value, discarded);
        assert.deepEqual(first.map(({ previous, current, outcome }) => [previous, current, outcome]), [
          [false, true, undefined],
          [true, false, { kind: "completed", value: saved }],
          [false, true, undefined],
          [true, false, { kind: "completed", value: discarded }],
        ]);
        assert.equal(second.length, first.length);
        for (const [index, change] of first.entries()) {
          assert.equal(change, second[index]);
          assert.equal(Object.isFrozen(change), true);
        }
        assert.equal(Object.isFrozen(savedOutcome), true);
        assert.equal(Object.isFrozen(saved), false);
        dialog.dispose();
      `);
    });

    await context.test("only cancellation consults its captured policy, and refusal stays silent", () => {
      check(`
        let policyCalls = 0;
        let permitted = false;
        const options = {
          canClose: () => {
            policyCalls += 1;
            return permitted;
          },
        };
        const dialog = Dialog.create(options);
        options.canClose = () => { throw new Error("Replaced policy must never be called."); };
        const outcomes = [];
        dialog.subscribeOpenChange(({ current, outcome }) => {
          if (!current) {
            outcomes.push(outcome);
          }
        });

        assert.deepEqual(dialog.close(), { status: "unchanged" });
        assert.equal(policyCalls, 0);
        dialog.open();
        assert.deepEqual(dialog.close(), { status: "rejected", reason: "denied" });
        assert.equal(dialog.isOpen, true);
        assert.equal(dialog.outcome, undefined);
        assert.deepEqual(outcomes, []);
        assert.equal(policyCalls, 1);

        assert.deepEqual(dialog.complete("saved"), { status: "changed" });
        dialog.open();
        assert.deepEqual(dialog.reconcileClose(), { status: "changed" });
        assert.equal(policyCalls, 1);

        permitted = true;
        dialog.open();
        assert.deepEqual(dialog.close(), { status: "changed" });
        assert.equal(policyCalls, 2);
        assert.deepEqual(outcomes, [
          { kind: "completed", value: "saved" },
          { kind: "host-closed" },
          { kind: "cancelled" },
        ]);
        assert.equal(dialog.outcome, outcomes[2]);
        dialog.dispose();
      `);
    });

    await context.test("policy and observation hold occupation across all requests", () => {
      check(`
        const nested = [];
        const dialog = Dialog.create({
          canClose: () => {
            nested.push(["policy", requests()]);
            return true;
          },
        });

        function requests() {
          return [dialog.open(), dialog.close(), dialog.complete("nested"), dialog.reconcileClose()];
        }

        dialog.subscribeOpenChange(({ current }) => {
          nested.push([current ? "opened" : "closed", requests()]);
        });
        assert.deepEqual(dialog.open(), { status: "changed" });
        assert.deepEqual(dialog.close(), { status: "changed" });
        assert.deepEqual(dialog.outcome, { kind: "cancelled" });
        assert.deepEqual(nested.map(([stage]) => stage), ["opened", "policy", "closed"]);
        for (const [, results] of nested) {
          for (const result of results) {
            assert.deepEqual(result, { status: "rejected", reason: "busy" });
          }
        }
        dialog.dispose();
      `);
    });

    await context.test("a throwing observer cannot undo commitment or stop later eligible observers", () => {
      check(`
        const dialog = Dialog.create();
        const seen = [];
        dialog.open();
        const release = dialog.subscribeOpenChange(() => { throw undefined; });
        dialog.subscribeOpenChange(({ outcome }) => { seen.push(outcome); });

        assert.throws(() => dialog.complete("committed"));
        assert.equal(dialog.isOpen, false);
        assert.deepEqual(seen, [{ kind: "completed", value: "committed" }]);
        assert.equal(dialog.outcome, seen[0]);

        release();
        assert.deepEqual(dialog.open(), { status: "changed" });
        assert.equal(dialog.outcome, undefined);
        dialog.dispose();
      `);
    });

    await context.test("borrowed registrations detach independently and additions wait for the next delivery", () => {
      check(`
        const dialog = Dialog.create();
        const { subscribeOpenChange } = dialog;
        const calls = [];
        const observer = ({ current }) => { calls.push(current); };
        subscribeOpenChange(({ current }) => {
          if (current) {
            detachFirst();
            subscribeOpenChange(({ outcome }) => { calls.push(outcome.kind); });
          }
        });
        const detachFirst = subscribeOpenChange(observer);
        const detachSecond = subscribeOpenChange(observer);
        assert.deepEqual(calls, []);

        dialog.open();
        assert.deepEqual(calls, [true]);
        detachFirst();
        detachSecond();
        detachSecond();

        assert.equal(dialog.lifecycle, "active");
        assert.deepEqual(dialog.close(), { status: "changed" });
        assert.deepEqual(calls, [true, "cancelled"]);
        dialog.dispose();
        assert.doesNotThrow(detachSecond);
      `);
    });

    await context.test("disposal before commitment is silent and disposal during delivery retains completion", () => {
      check(`
        const before = Dialog.create({
          canClose: () => {
            before.dispose();
            return true;
          },
        });
        before.open();
        const unexpected = [];
        before.subscribeOpenChange((change) => { unexpected.push(change); });

        const disposed = { status: "rejected", reason: "disposed" };
        assert.deepEqual(before.close(), disposed);
        assert.equal(before.lifecycle, "disposed");
        assert.equal(before.isOpen, true);
        assert.equal(before.outcome, undefined);
        assert.deepEqual(unexpected, []);

        const during = Dialog.create();
        const outcomes = [];
        during.open();
        const release = during.subscribeOpenChange(({ outcome }) => {
          outcomes.push(outcome);
          during.dispose();
          assert.deepEqual(during.open(), disposed);
        });
        during.subscribeOpenChange((change) => { unexpected.push(change); });

        assert.deepEqual(during.complete("committed"), { status: "changed" });
        assert.equal(during.lifecycle, "disposed");
        assert.equal(during.isOpen, false);
        assert.deepEqual(outcomes, [{ kind: "completed", value: "committed" }]);
        assert.equal(during.outcome, outcomes[0]);
        assert.deepEqual(unexpected, []);

        for (const dialog of [before, during]) {
          for (const result of [dialog.open(), dialog.close(), dialog.complete(), dialog.reconcileClose()]) {
            assert.deepEqual(result, disposed);
          }
          assert.throws(() => dialog.subscribeOpenChange(() => {}));
          assert.doesNotThrow(dialog.dispose);
        }
        assert.doesNotThrow(release);
      `);
    });

    await context.test("guard errors and asynchronous results leave the request reusable", () => {
      check(`
        assert.throws(() => Dialog.create({ canClose: true }), TypeError);
        const failure = new Error("Close policy failed.");
        let decide = () => Promise.resolve(true);
        const dialog = Dialog.create({ canClose: () => decide() });
        dialog.open();
        const changes = [];
        dialog.subscribeOpenChange((change) => { changes.push(change); });

        assert.throws(() => dialog.close(), TypeError);
        decide = () => { throw failure; };
        assert.throws(() => dialog.close(), (error) => error === failure);
        assert.equal(dialog.isOpen, true);
        assert.equal(dialog.outcome, undefined);
        assert.deepEqual(changes, []);

        decide = () => true;
        assert.deepEqual(dialog.close(), { status: "changed" });
        assert.equal(changes.length, 1);
        assert.deepEqual(dialog.outcome, { kind: "cancelled" });
        dialog.dispose();
      `);
    });
  });
});

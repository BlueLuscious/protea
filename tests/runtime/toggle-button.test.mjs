import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("ToggleButton preserves pressed state and availability through the packed public API", async (context) => {
  await withComponentsConsumer("protea-toggle-button-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { ButtonComponent } from "@luscious-garden/protea-components/button";
        import { ToggleButton, ToggleButtonComponent } from "@luscious-garden/protea-components/button/toggle";

        const changed = { status: "changed" };
        const rejection = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("both creation paths share an identity and own independent state and lifetimes", () => {
      check(`
        assert.equal(Object.isFrozen(ToggleButton), true);
        assert.deepEqual(Reflect.ownKeys(ToggleButton), ["create"]);
        assert.throws(() => Reflect.construct(ToggleButton, []), TypeError);
        const { create } = ToggleButton;
        const { identity } = ToggleButtonComponent;
        const convenient = create({ initialPressed: true });
        const direct = Component.create(ToggleButtonComponent, { initialPressed: true });
        assert.equal(Object.isFrozen(ToggleButtonComponent), true);
        assert.equal(identity, ToggleButtonComponent.identity);
        assert.deepEqual(identity, { namespace: "protea", name: "toggle-button" });
        assert.notEqual(identity, ButtonComponent.identity);
        assert.equal(convenient.identity, identity);
        assert.ok(convenient instanceof ToggleButtonComponent);
        assert.ok(direct instanceof ToggleButtonComponent);
        assert.equal(direct.identity, identity);
        assert.notEqual(convenient, direct);
        for (const name of ["scope", "activate", "subscribeActivation", "requestPressed"]) {
          assert.equal(name in convenient, false);
        }

        assert.deepEqual(convenient.toggle(), changed);
        convenient.setDisabled(true);
        assert.equal(convenient.isPressed, false);
        assert.equal(direct.isPressed, true);
        assert.equal(direct.isDisabled, false);
        convenient.dispose();
        assert.equal(convenient.lifecycle, "disposed");
        assert.equal(direct.lifecycle, "active");
        assert.deepEqual(direct.toggle(), changed);
        direct.dispose();
      `);
    });

    await context.test("creation defaults omitted values and validates captured configuration", () => {
      check(`
        const defaults = [ToggleButton.create(), ToggleButton.create(undefined),
          ToggleButton.create({}), Component.create(ToggleButtonComponent, undefined),
          ToggleButton.create({ initialPressed: undefined, initialDisabled: undefined })];
        for (const button of defaults) {
          assert.equal(button.isPressed, false);
          assert.equal(button.isDisabled, false);
          button.dispose();
        }

        let readsPressed = 0;
        let readsDisabled = 0;
        let initial = true;
        const options = {
          get initialPressed() { readsPressed += 1; return initial; },
          get initialDisabled() { readsDisabled += 1; return initial; },
        };
        const captured = ToggleButton.create(options);
        initial = false;
        assert.equal(Object.isFrozen(options), false);
        assert.equal(captured.isPressed, true);
        assert.equal(captured.isDisabled, true);
        assert.deepEqual(captured.toggle(), rejection("denied"));
        assert.equal(captured.isPressed, true);
        captured.setDisabled(false);
        assert.deepEqual(captured.toggle(), changed);
        assert.equal(readsPressed, 1);
        assert.equal(readsDisabled, 1);

        for (const invalid of [null, [], false, 0, "options", () => {}]) {
          assert.throws(() => ToggleButton.create(invalid), TypeError);
        }
        for (const invalid of [null, 0, "false", {}, [], () => {}]) {
          assert.throws(() => ToggleButton.create({ initialPressed: invalid }), TypeError);
          assert.throws(() => ToggleButton.create({ initialDisabled: invalid }), TypeError);
        }
        const failure = new Error("read failed");
        assert.throws(() => ToggleButton.create({ get initialPressed() { throw failure; } }),
          (error) => error === failure);
        assert.equal(captured.lifecycle, "active");
        captured.dispose();
      `);
    });

    await context.test("bound methods deliver committed frozen changes synchronously and release one registration", () => {
      check(`
        const button = ToggleButton.create();
        const { toggle, subscribePressedChange, subscribeDisabledChange, setDisabled } = button;
        const changes = [];
        const listen = (change) => {
          assert.equal(button.isPressed, change.current);
          assert.equal(Object.isFrozen(change), true);
          changes.push(change);
        };
        const release = subscribePressedChange(listen);
        subscribePressedChange(listen);
        assert.deepEqual(changes, []);
        assert.throws(() => subscribePressedChange(null), TypeError);
        assert.throws(() => subscribeDisabledChange(null), TypeError);
        assert.throws(() => setDisabled("true"), TypeError);

        assert.deepEqual(toggle(), changed);
        assert.deepEqual(changes, [{ previous: false, current: true }, { previous: false, current: true }]);
        release();
        release();
        assert.deepEqual(toggle(), changed);
        assert.deepEqual(changes[2], { previous: true, current: false });

        const disabledChanges = [];
        const releaseDisabled = subscribeDisabledChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(button.isDisabled, change.current);
          disabledChanges.push(change);
        });
        assert.equal(setDisabled(true), undefined);
        assert.equal(setDisabled(true), undefined);
        assert.deepEqual(disabledChanges, [{ previous: false, current: true }]);
        assert.deepEqual(toggle(), rejection("denied"));
        assert.equal(changes.length, 3);
        button.dispose();
        release();
        releaseDisabled();
        assert.equal(changes.length, 3);
        assert.equal(disabledChanges.length, 1);
      `);
    });

    await context.test("availability and pressed delivery use separate occupation and committed reads", () => {
      check(`
        const button = ToggleButton.create();
        const events = [];
        const releasePressed = button.subscribePressedChange((change) => {
          events.push(["pressed", change.current]);
          button.setDisabled(true);
          assert.equal(button.isDisabled, true);
          assert.deepEqual(button.toggle(), rejection("busy"));
        });
        button.subscribeDisabledChange((change) => {
          events.push(["disabled", change.current]);
          assert.equal(button.isDisabled, change.current);
          assert.throws(() => button.setDisabled(change.current));
          assert.throws(() => button.setDisabled(change.previous));
          if (!change.current) {
            assert.equal(button.isPressed, true);
            assert.deepEqual(button.toggle(), changed);
          }
        });

        assert.deepEqual(button.toggle(), changed);
        assert.equal(button.isPressed, true);
        assert.deepEqual(button.toggle(), rejection("denied"));
        releasePressed();
        button.subscribePressedChange((change) => { events.push(["pressed", change.current]); });
        button.setDisabled(false);
        assert.equal(button.isPressed, false);
        assert.deepEqual(events, [
          ["pressed", true], ["disabled", true], ["disabled", false], ["pressed", false],
        ]);
        button.dispose();
      `);
    });

    await context.test("observer failure preserves commitment and later requests after ordered delivery", () => {
      check(`
        const button = ToggleButton.create();
        const events = [];
        let releaseSkipped;
        const releaseFailing = button.subscribePressedChange(() => {
          events.push("failing");
          releaseSkipped();
          button.subscribePressedChange(() => { events.push("added"); });
          throw undefined;
        });
        releaseSkipped = button.subscribePressedChange(() => { events.push("removed"); });
        button.subscribePressedChange(() => { events.push(["observed", button.isPressed]); });

        assert.throws(() => button.toggle());
        assert.equal(button.isPressed, true);
        assert.deepEqual(events, ["failing", ["observed", true]]);
        releaseFailing();
        assert.deepEqual(button.toggle(), changed);
        assert.equal(button.isPressed, false);
        assert.deepEqual(events, ["failing", ["observed", true], ["observed", false], "added"]);
        button.dispose();
      `);
    });

    await context.test("disposal takes priority and stops pending delivery while retaining both readings", () => {
      check(`
        const button = ToggleButton.create();
        const events = [];
        button.subscribeDisabledChange((change) => { events.push(["disabled", change.current]); });
        const release = button.subscribePressedChange((change) => {
          events.push(["pressed", change.current]);
          button.setDisabled(true);
          button.dispose();
          assert.deepEqual(button.toggle(), rejection("disposed"));
        });
        button.subscribePressedChange(() => { events.push("pending"); });

        assert.deepEqual(button.toggle(), changed);
        assert.equal(button.lifecycle, "disposed");
        assert.equal(button.isPressed, true);
        assert.equal(button.isDisabled, true);
        assert.deepEqual(button.toggle(), rejection("disposed"));
        assert.throws(() => button.setDisabled(false));
        assert.throws(() => button.subscribePressedChange(() => {}));
        assert.throws(() => button.subscribeDisabledChange(() => {}));
        assert.deepEqual(events, [["pressed", true], ["disabled", true]]);
        release();
        release();
      `);
    });
  });
});

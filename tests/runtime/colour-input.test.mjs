import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("ColourInput confirms canonical opaque sRGB through its packed public API", async (context) => {
  await withComponentsConsumer("protea-colour-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { ColourInput, ColourInputComponent } from "@luscious-garden/protea-components/input/colour";

        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("both creation paths require an initial colour and capture it once", () => {
      check(`
        const { create } = ColourInput;
        let reads = 0;
        const accent = create({ get initialValue() { reads++; return "#3A6eA5"; } });
        const other = Component.create(ColourInputComponent, { initialValue: "#000000" });

        assert.equal(reads, 1);
        assert.ok(accent instanceof ColourInputComponent);
        assert.ok(other instanceof ColourInputComponent);
        assert.notEqual(accent, other);
        assert.deepEqual(accent.identity, { namespace: "protea", name: "colour-input" });
        assert.equal(accent.identity, other.identity);
        assert.equal(accent.value, "#3a6ea5");
        assert.equal(other.value, "#000000");

        for (const options of [undefined, {}, [], { initialValue: 0 }]) {
          assert.throws(() => create(options), TypeError);
          assert.throws(() => Component.create(ColourInputComponent, options), TypeError);
        }
        assert.throws(() => create({ initialValue: "" }), RangeError);
        assert.throws(() => Component.create(ColourInputComponent, { initialValue: "#fff" }), RangeError);

        accent.dispose();
        assert.equal(other.lifecycle, "active");
        assert.equal(other.value, "#000000");
        other.dispose();
      `);
    });

    await context.test("invalid strings preserve the current colour while invalid types report a TypeError", () => {
      check(String.raw`
        const accent = ColourInput.create({ initialValue: "#107abc" });
        const observations = [];
        const release = accent.subscribeValueChange((change) => { observations.push(change); });

        for (const invalid of [
          "", "blue", "rgb(16 122 188)", "color(display-p3 0 1 0)", "#abc", "#abcd",
          "#107abcff", "#107abg", "107abc", " #107abc", "#107abc\n", "#１０７abc",
        ]) {
          assert.deepEqual(accent.requestValue(invalid), rejected("denied"), JSON.stringify(invalid));
          assert.equal(accent.value, "#107abc");
        }
        for (const invalid of [undefined, null, 0, new String("#107abc")]) {
          assert.throws(() => accent.requestValue(invalid), TypeError);
        }

        assert.deepEqual(observations, []);
        assert.equal(accent.value, "#107abc");
        release();
        accent.dispose();
      `);
    });

    await context.test("canonical equality is silent and effective changes notify before disposal", () => {
      check(`
        const accent = ColourInput.create({ initialValue: "#010a2b" });
        const changes = [];
        const { dispose, requestValue, subscribeValueChange } = accent;
        const release = subscribeValueChange((change) => {
          assert.equal(Object.isFrozen(change), true);
          assert.equal(accent.value, change.current);
          assert.deepEqual(requestValue(null), rejected("busy"));
          changes.push(change);
        });

        assert.deepEqual(changes, []);
        assert.deepEqual(requestValue("#010A2B"), unchanged);
        assert.deepEqual(requestValue("#FFAAbb"), changed);
        assert.deepEqual(requestValue("#ffaabb"), unchanged);
        assert.deepEqual(changes, [{ previous: "#010a2b", current: "#ffaabb" }]);

        release();
        release();
        assert.deepEqual(requestValue("#FFFFFF"), changed);
        assert.deepEqual(changes, [{ previous: "#010a2b", current: "#ffaabb" }]);

        const terminalChanges = [];
        const terminalRelease = subscribeValueChange((change) => { terminalChanges.push(change); });
        dispose();
        assert.equal(accent.lifecycle, "disposed");
        assert.equal(accent.value, "#ffffff");
        assert.deepEqual(requestValue(null), rejected("disposed"));
        assert.throws(() => subscribeValueChange(() => {}));
        assert.deepEqual(terminalChanges, []);
        terminalRelease();
      `);
    });
  });
});

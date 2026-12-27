import assert from "node:assert/strict";
import test from "node:test";
import { runNode, withComponentsConsumer } from "../shared/core-candidate.mjs";

test("FileInput owns confirmed file metadata through its packed public API", async (context) => {
  await withComponentsConsumer("protea-file-input-runtime-test", async ({ consumer }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component } from "@luscious-garden/protea-core";
        import { FileInput, FileInputComponent } from "@luscious-garden/protea-components/input/file";

        const image = { id: "image", name: "note.png", type: "image/png", size: 12, lastModified: -1 };
        const document = { id: "document", name: "note.pdf", type: "application/pdf", size: 24, lastModified: 0 };
        const changed = { status: "changed" };
        const unchanged = { status: "unchanged" };
        const rejected = (reason) => ({ status: "rejected", reason });
        ${source}
      `], consumer);

      assert.equal(result.status, 0, result.stdout + result.stderr);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("construction starts empty and restricts cardinality per instance", () => {
      check(`
        const { create } = FileInput;
        const single = create();
        let reads = 0;
        const multiple = Component.create(FileInputComponent, {
          get multiple() {
            reads++;
            return true;
          },
        });
        assert.equal(reads, 1);
        assert.ok(single instanceof FileInputComponent);
        assert.ok(multiple instanceof FileInputComponent);
        assert.notEqual(single, multiple);
        assert.deepEqual(single.identity, { namespace: "protea", name: "file-input" });
        assert.equal(single.identity, multiple.identity);
        assert.deepEqual(single.selection, []);
        assert.ok(Object.isFrozen(single.selection));
        assert.deepEqual(multiple.selection, []);

        assert.deepEqual(single.requestSelection([image, document]), rejected("denied"));
        assert.deepEqual(single.selection, []);
        assert.deepEqual(single.requestSelection([document]), changed);
        assert.deepEqual(single.requestSelection([image, document]), rejected("denied"));
        assert.deepEqual(single.selection, [document]);
        assert.deepEqual(multiple.requestSelection([document, image]), changed);
        assert.deepEqual(multiple.selection, [document, image]);

        for (const options of [null, [], 1, { multiple: 1 }, { accepts: 1 }]) {
          assert.throws(() => create(options), TypeError);
          assert.throws(() => Component.create(FileInputComponent, options), TypeError);
        }
        single.dispose();
        assert.equal(multiple.lifecycle, "active");
        assert.deepEqual(multiple.selection, [document, image]);
        multiple.dispose();
      `);
    });

    await context.test("copies only metadata and preserves identity, order and equality", () => {
      check(`
        const model = FileInput.create({ multiple: true });
        const { requestSelection, subscribeSelectionChange } = model;
        const twin = { ...image, id: "two-files-can-have-the-same-name" };
        const first = { ...image, arrayBuffer: () => { throw new Error("unexpected read"); } };
        Object.defineProperty(first, "nativeHandle", {
          get() { throw new Error("unexpected handle access"); },
        });
        const proposed = [first, twin];
        const expected = [{ ...image }, { ...twin }];
        const initial = model.selection;
        const observations = [];
        const release = subscribeSelectionChange((change) => {
          assert.equal(model.selection, change.current);
          assert.ok(Object.isFrozen(change));
          assert.ok(Object.isFrozen(change.previous));
          assert.ok(Object.isFrozen(change.current));
          assert.ok(change.current.every(Object.isFrozen));
          observations.push(change);
        });
        assert.deepEqual(observations, []);
        assert.deepEqual(requestSelection(proposed), changed);
        assert.notEqual(model.selection, proposed);
        assert.notEqual(model.selection[0], first);
        assert.equal(observations[0].previous, initial);
        const committed = model.selection;

        first.name = "renamed.png";
        proposed.reverse().pop();
        assert.deepEqual(committed, expected);
        assert.deepEqual(requestSelection(expected.map((file) => ({ ...file }))), unchanged);
        assert.equal(model.selection, committed);
        assert.equal(observations.length, 1);

        const reversed = [expected[1], expected[0]];
        assert.deepEqual(requestSelection(reversed), changed);
        assert.equal(observations[1].previous, committed);
        assert.deepEqual(observations[1].current, reversed);
        const metadataUpdate = [{ ...reversed[0], size: 0 }, reversed[1]];
        assert.deepEqual(requestSelection(metadataUpdate), changed);
        assert.deepEqual(observations[2].current, metadataUpdate);

        assert.deepEqual(requestSelection([]), changed);
        assert.deepEqual(observations[3], { previous: metadataUpdate, current: [] });
        assert.deepEqual(requestSelection([]), unchanged);
        assert.equal(observations.length, 4);
        release();
        model.dispose();
      `);
    });

    await context.test("applies whole-replacement admission to copied references before commitment", () => {
      check(`
        const visits = [];
        let admitsImages = true;
        const failure = new Error("policy failure");
        let mode;
        let reads = 0;
        const model = FileInput.create({
          multiple: true,
          get accepts() {
            reads++;
            return function (file) {
              assert.equal(this, undefined);
              assert.ok(Object.isFrozen(file));
              visits.push(file.id);
              if (mode === "throw") {
                throw failure;
              }
              if (mode === "non-boolean") {
                return 1;
              }
              return admitsImages && file.type.startsWith("image/");
            };
          },
        });
        const observations = [];
        model.subscribeSelectionChange((change) => observations.push(change));

        assert.deepEqual(model.requestSelection([image]), changed);
        const accepted = model.selection;
        const second = { ...image, id: "second" };
        assert.deepEqual(model.requestSelection([second, document]), rejected("denied"));
        assert.equal(model.selection, accepted);
        assert.deepEqual(visits, ["image", "second", "document"]);
        assert.equal(observations.length, 1);

        admitsImages = false;
        assert.deepEqual(model.requestSelection([image]), rejected("denied"));
        assert.equal(model.selection, accepted);
        mode = "throw";
        assert.throws(() => model.requestSelection([second]), (error) => error === failure);
        mode = "non-boolean";
        assert.throws(() => model.requestSelection([second]), TypeError);
        assert.equal(model.selection, accepted);
        assert.equal(observations.length, 1);

        const beforeClear = visits.slice();
        assert.deepEqual(model.requestSelection([]), changed);
        assert.deepEqual(visits, beforeClear);
        assert.equal(observations.length, 2);
        mode = undefined;
        admitsImages = true;
        assert.deepEqual(model.requestSelection([second]), changed);
        assert.equal(reads, 1);
        model.dispose();
      `);
    });

    await context.test("rejects malformed metadata without accepting a partial selection", () => {
      check(`
        const model = FileInput.create({ multiple: true });
        const unknownMediaType = { ...document, type: "" };
        assert.deepEqual(model.requestSelection([unknownMediaType]), changed);
        const accepted = model.selection;
        const inheritedSlot = Object.create(Array.prototype);
        Object.defineProperty(inheritedSlot, "0", {
          get() { assert.fail("inherited file reference read"); },
        });
        const sparse = Object.setPrototypeOf(new Array(1), inheritedSlot);
        let deliveries = 0;
        model.subscribeSelectionChange(() => deliveries++);

        for (const malformed of [
          null, {}, "note.png", sparse, [null], [[]], [image, {}], [{ ...image, id: "" }],
          [{ ...image, name: "" }], [{ ...image, type: null }], [{ ...image, size: "12" }],
          [{ ...image, lastModified: "0" }],
        ]) {
          assert.throws(() => model.requestSelection(malformed), TypeError);
        }
        for (const invalid of [
          [image, { ...document, id: image.id }], [{ ...image, size: -1 }], [{ ...image, size: Infinity }],
          [{ ...image, lastModified: 0.5 }], [{ ...image, lastModified: Number.MAX_SAFE_INTEGER + 1 }],
        ]) {
          assert.throws(() => model.requestSelection(invalid), RangeError);
        }
        assert.equal(deliveries, 0);
        assert.equal(model.selection, accepted);
        assert.deepEqual(model.requestSelection([image]), changed);
        assert.equal(deliveries, 1);
        model.dispose();
      `);
    });

    await context.test("prioritises occupation and disposal during admission and delivery", () => {
      check(`
        let disposeDuringAdmission = false;
        let attempts = 0;
        const model = FileInput.create({
          multiple: true,
          accepts() {
            attempts++;
            assert.deepEqual(model.requestSelection(null), rejected("busy"));
            if (disposeDuringAdmission) {
              model.dispose();
              return false;
            }
            return true;
          },
        });
        const failure = new Error("observer failure");
        const releaseFailure = model.subscribeSelectionChange(() => { throw failure; });
        const observations = [];
        const observe = ({ current }) => {
          assert.equal(current, model.selection);
          assert.deepEqual(model.requestSelection(null), rejected("busy"));
          observations.push(current);
        };
        const releaseDuplicate = model.subscribeSelectionChange(observe);
        const releaseObserver = model.subscribeSelectionChange(observe);
        releaseDuplicate();
        releaseDuplicate();
        let nameReads = 0;
        const reentrant = {
          ...image,
          get name() {
            nameReads++;
            assert.deepEqual(model.requestSelection(null), rejected("busy"));
            return image.name;
          },
        };
        assert.throws(() => model.requestSelection([reentrant]), (error) => {
          assert.ok(error instanceof AggregateError);
          assert.deepEqual(error.errors, [failure]);
          return true;
        });
        assert.equal(nameReads, 1);
        const confirmed = model.selection;
        assert.deepEqual(confirmed, [image]);
        assert.deepEqual(observations, [[image]]);
        releaseFailure();

        disposeDuringAdmission = true;
        assert.deepEqual(model.requestSelection([image, document]), rejected("disposed"));
        assert.equal(attempts, 2);
        assert.equal(model.selection, confirmed);
        assert.deepEqual(observations, [[image]]);
        assert.deepEqual(model.requestSelection(null), rejected("disposed"));
        assert.throws(() => model.subscribeSelectionChange(observe));
        releaseObserver();

        const sibling = FileInput.create();
        sibling.subscribeSelectionChange(() => sibling.dispose());
        const releasePending = sibling.subscribeSelectionChange(() => assert.fail("delivery after disposal"));
        assert.deepEqual(sibling.requestSelection([document]), changed);
        assert.equal(sibling.lifecycle, "disposed");
        assert.deepEqual(sibling.selection, [document]);
        releasePending();
      `);
    });
  });
});

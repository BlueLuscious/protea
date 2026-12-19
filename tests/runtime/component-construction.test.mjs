import assert from "node:assert/strict";
import { cp } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { runNode, withCoreConsumer } from "../shared/core-candidate.mjs";

test("component construction honours its protocol through the packed public API", async (context) => {
  await withCoreConsumer("protea-component-construction-test", async ({ consumer, installed }) => {
    function check(source) {
      const result = runNode(["--input-type=module", "--eval", `
        import assert from "node:assert/strict";
        import { Component, Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
        ${source}
      `], consumer);

      assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("definition preparation captures identity and constructor without running or freezing author data", () => {
      check(`
        let constructions = 0;
        const model = class {
          constructor() { constructions += 1; }
        };
        const identity = { name: "counter-1", namespace: "my-ui", ignored: true };
        const draft = { identity, model, ignored: true };
        const definition = Component.define(draft);
        assert.equal(constructions, 0);
        assert.notEqual(definition, draft);
        assert.notEqual(definition.identity, identity);
        assert.equal(Object.isFrozen(definition), true);
        assert.equal(Object.isFrozen(definition.identity), true);
        assert.equal(Object.isFrozen(model), false);
        assert.equal(Object.hasOwn(definition, "ignored"), false);
        assert.equal(Object.hasOwn(definition.identity, "ignored"), false);
        assert.equal(definition.model, model);

        identity.name = "changed";
        draft.model = () => { throw new Error("The draft constructor should no longer be used"); };
        assert.equal(definition.identity.name, "counter-1");
        assert.equal(definition.identity.namespace, "my-ui");
        assert.throws(() => Component.create(draft));
        assert.equal(constructions, 0);

        const instance = Component.create(definition);
        assert.equal(instance.definition, definition);
        assert.equal(constructions, 1);
        instance.dispose();
        const unnamespaced = Component.define({ identity: { name: "counter", namespace: undefined }, model });
        assert.equal(Object.hasOwn(unnamespaced.identity, "namespace"), false);
      `);
    });

    await context.test("creation accepts a separately prepared structural definition without replacing it", async () => {
      await cp(join(installed, "dist"), join(consumer, "second-core"), { recursive: true });

      check(`
        const extra = {};
        const identity = { name: "foreign-counter" };
        class model { read() { return 42; } }
        const incomplete = Object.freeze({ identity, model });
        assert.throws(() => Component.create(incomplete));

        const definition = Object.freeze({ identity: Object.freeze(identity), model, extra });
        const instance = Component.create(definition);
        assert.equal(instance.definition, definition);
        assert.equal(instance.definition.extra, extra);
        assert.equal(Object.isFrozen(extra), false);
        assert.equal(instance.read(), 42);
        instance.dispose();

        const other = await import("./second-core/index.js");
        assert.notEqual(other.Component, Component);
        const authored = { identity, model };
        const firstDefinition = Component.define(authored);
        const secondDefinition = other.Component.define(authored);
        const first = other.Component.create(firstDefinition);
        const second = Component.create(secondDefinition);
        assert.equal(first.definition, firstDefinition);
        assert.equal(second.definition, secondDefinition);
        assert.equal(first.read(), second.read());
        first.dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(second.lifecycle, "active");
        second.dispose();
      `);
    });

    await context.test("invalid definition fields are rejected without evaluating accessors or constructors", () => {
      check(`
        let calls = 0;
        class model { constructor() { calls += 1; } }
        const identity = Object.freeze({ name: "counter" });
        const accessor = () => { calls += 1; return model; };
        const withModelGetter = Object.freeze(Object.defineProperty({ identity }, "model", { get: accessor }));
        const withIdentityGetter = Object.freeze(Object.defineProperty({ model }, "identity", {
          get() { calls += 1; return identity; },
        }));
        const withNamespaceGetter = Object.freeze({
          identity: Object.freeze(Object.defineProperty({ name: "counter" }, "namespace", { get: accessor })),
          model,
        });
        for (const invalid of [withModelGetter, withIdentityGetter, withNamespaceGetter]) {
          assert.throws(() => Component.define(invalid));
          assert.throws(() => Component.create(invalid));
        }
        const undefinedPreparedNamespace = Object.freeze({
          identity: Object.freeze({ name: "counter", namespace: undefined }),
          model,
        });
        assert.throws(() => Component.create(undefinedPreparedNamespace), TypeError);
        const inheritedNamespace = Object.freeze({
          identity: Object.freeze(Object.assign(Object.create({ get namespace() { return accessor(); } }), {
            name: "counter",
          })),
          model,
        });
        assert.throws(() => Component.create(inheritedNamespace));
        assert.equal(Object.hasOwn(Component.define(inheritedNamespace).identity, "namespace"), false);
        assert.throws(() => Component.define(Object.create({ identity, model })));
        for (const name of ["", "Counter", " counter", "counter ", "counter\\n", "two--parts", "ö", 5]) {
          assert.throws(() => Component.define({ identity: { name }, model }));
          assert.throws(() => Component.create(Object.freeze({ identity: Object.freeze({ name }), model })));
        }
        assert.throws(() => Component.define({ identity: { name: "valid", namespace: "Not-valid" }, model }));
        assert.throws(() => Component.define({ identity, model: true }));
        const legacy = Object.freeze({ identity, setup: accessor });
        const mixed = Object.freeze({ identity, model, setup: undefined });
        const inheritedSetup = Object.freeze(Object.assign(Object.create({ get setup() { return accessor(); } }), {
          identity, model,
        }));
        for (const invalid of [legacy, mixed, inheritedSetup]) {
          assert.throws(() => Component.define(invalid), TypeError);
          assert.throws(() => Component.create(invalid), TypeError);
        }
        const arrow = Object.assign(() => ({}), { prototype: {} });
        for (const invalidModel of [function* () {}, async function* () {}, arrow]) {
          assert.throws(() => Component.define({ identity, model: invalidModel }), TypeError);
          assert.throws(() => Component.create(Object.freeze({ identity, model: invalidModel })), TypeError);
        }
        assert.equal(calls, 0);
      `);
    });

    await context.test("direct instances preserve receivers and descriptors with independent state and lifetime", () => {
      check(`
        class Counter {
          #value;
          constructor(value) { this.#value = value; }
          get value() { return this.#value; }
          increment() { this.#value += 1; }
        }

        const marker = Symbol("counter-marker");
        const releaseStates = [];
        let reads = 0;
        const definition = Component.define({
          identity: { name: "counter" },
          model: class {
            #counter;
            label = "initial";
            [marker] = "counter";

            constructor(scope, options) {
              assert.equal(Object.isFrozen(options), false);
              assert.equal(Object.isFrozen(scope), true);
              scope.addCleanup(() => { releaseStates.push(scope.lifecycle); });
              this.#counter = new Counter(options.initial);
              Object.defineProperty(this, "hidden", { value: "retained" });
            }

            get title() { return this.label; }
            set title(label) { this.label = label; }
            get value() { reads += 1; return this.#counter.value; }
            increment() {
              if (this.lifecycle !== componentLifecycleStates.active) {
                throw new Error("Counter is disposed");
              }
              this.#counter.increment();
              return this.value;
            }
          },
        });

        const options = { initial: 7 };
        const first = Component.create(definition, options);
        const second = Component.create(definition, options);
        assert.equal(reads, 0);
        assert.notEqual(first, second);
        assert.equal(first.definition, definition);
        assert.equal(second.definition, definition);
        assert.equal(Object.getPrototypeOf(first), definition.model.prototype);
        assert.equal(Object.isSealed(first), true);
        assert.equal(first[marker], "counter");
        assert.equal(first.hidden, "retained");
        assert.equal(Object.keys(first).includes("hidden"), false);
        assert.throws(() => { first.hidden = "write"; });
        first.title = "updated";
        assert.equal(first.title, "updated");
        assert.equal(second.title, "initial");
        assert.throws(() => { first.definition = {}; });
        assert.throws(() => { first.lifecycle = "disposed"; });
        assert.throws(() => { first.dispose = () => {}; });
        assert.throws(() => { first.additional = true; });
        assert.equal(first.increment(), 8);
        assert.equal(second.value, 7);
        first.dispose();
        first.dispose();
        assert.equal(first.lifecycle, componentLifecycleStates.disposed);
        assert.equal(second.lifecycle, componentLifecycleStates.active);
        assert.deepEqual(releaseStates, [componentLifecycleStates.disposed]);
        assert.throws(() => first.increment());
        assert.equal(first.value, 8);
        second.dispose();
        assert.deepEqual(releaseStates, [componentLifecycleStates.disposed, componentLifecycleStates.disposed]);
      `);
    });

    await context.test("failed construction attempts every acquired release and preserves borrowed scope ownership", () => {
      check(`
        const borrowedScope = Scope.create();
        const connections = new Set();
        let borrowedReleases = 0;
        borrowedScope.addCleanup(() => { borrowedReleases += 1; });
        assert.equal(Object.hasOwn(borrowedScope, "definition"), false);
        const borrowed = {
          scope: borrowedScope,
          connect() {
            const token = Symbol("borrowed-connection");
            connections.add(token);
            return () => { connections.delete(token); };
          },
        };

        let capturedScope;
        let scopeReplacementResults;
        const releases = [];
        const definition = Component.define({
          identity: { name: "partially-created" },
          model: class { constructor(scope, options) {
            capturedScope = scope;
            scope.addCleanup(() => {
              releases.push(scope.lifecycle);
              scope.dispose();
              throw new Error("release reported failure");
            });
            const disconnect = options.borrowed.connect();
            scope.addCleanup(() => {
              releases.push(scope.lifecycle);
              disconnect();
            });
            scopeReplacementResults = [
              Reflect.set(scope, "dispose", () => {}),
              Reflect.set(scope, "addCleanup", () => {}),
            ];
            throw new Error("construction failed");
          } },
        });
        assert.throws(() => Component.create(definition, { borrowed }));
        assert.deepEqual(scopeReplacementResults, [false, false]);
        assert.equal(capturedScope.lifecycle, componentLifecycleStates.disposed);
        assert.deepEqual(releases, [componentLifecycleStates.disposed, componentLifecycleStates.disposed]);
        assert.equal(connections.size, 0);
        assert.equal(borrowed.scope.lifecycle, componentLifecycleStates.active);
        assert.equal(borrowedReleases, 0);
        capturedScope.dispose();
        assert.equal(releases.length, 2);
        borrowed.scope.dispose();
        assert.equal(borrowedReleases, 1);
      `);
    });

    await context.test("reserved descriptors and unsupported surfaces fail before publication and release the new scope", () => {
      check(`
        let getterCalls = 0;
        const surfaces = [
          ...["definition", "lifecycle", "dispose", "then"].map((key) => ({
            attach(instance) {
              Object.defineProperty(instance, key, { get() { getterCalls += 1; return undefined; } });
              return instance;
            },
          })),
          { attach(instance) { Object.defineProperty(instance, "then", { value: undefined }); return instance; } },
          { attach() { return Promise.resolve({}); } },
          { attach() { return new (class Foreign {})(); } },
          { attach() { return []; } },
          { attach() { return () => ({}); } },
          { attach(instance) { return Object.preventExtensions(instance); } },
        ];
        let releases = 0;
        for (const [index, surface] of surfaces.entries()) {
          const definition = Component.define({
            identity: { name: "invalid-surface" },
            model: class { constructor(scope) {
              scope.addCleanup(() => {
                assert.equal(scope.lifecycle, componentLifecycleStates.disposed);
                releases += 1;
              });
              return surface.attach(this);
            } },
          });
          assert.throws(() => Component.create(definition));
          assert.equal(releases, index + 1);
        }
        assert.equal(getterCalls, 0);
      `);
    });

    await context.test("a model cannot publish an instance after ending its constructor scope", () => {
      check(`
        let releases = 0;
        const definition = Component.define({
          identity: { name: "terminal-at-construction" },
          model: class { constructor(scope) {
            scope.addCleanup(() => { releases += 1; });
            scope.dispose();
          } },
        });
        assert.throws(() => Component.create(definition));
        assert.equal(releases, 1);
      `);
    });
    await context.test("constructs a direct model and protects the same scoped instance", () => {
      check(`
        let captured;
        let released = 0;
        class Model {
          #value;
          constructor(scope, options) {
            this.#value = options.value;
            this.read = () => this.#value;
            scope.addCleanup(() => released++);
            captured = this;
          }
          get value() { return this.#value; }
        }
        const definition = Component.define({ identity: { name: "model" }, model: Model });
        const instance = Component.create(definition, { value: 7 });
        assert.equal(instance, captured);
        assert.equal(instance instanceof Model, true);
        assert.equal(instance.definition, definition);
        assert.equal(definition.model, Model);
        assert.equal(instance.read(), 7);
        assert.equal(instance.value, 7);
        const { read } = instance;
        assert.equal(read(), 7);
        assert.equal(Object.isSealed(instance), true);
        assert.equal(Object.hasOwn(instance, "value"), false);
        assert.equal(Object.keys(instance).includes("value"), false);
        assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "definition"), {
          value: definition, writable: false, enumerable: true, configurable: false,
        });
        assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "dispose"), {
          value: instance.dispose, writable: false, enumerable: true, configurable: false,
        });
        const lifecycle = Object.getOwnPropertyDescriptor(instance, "lifecycle");
        assert.equal(typeof lifecycle.get, "function");
        assert.equal(lifecycle.set, undefined);
        assert.equal(lifecycle.enumerable, true);
        assert.equal(lifecycle.configurable, false);
        assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "then"), {
          value: undefined, writable: false, enumerable: false, configurable: false,
        });
        Model.prototype.then = () => { throw new Error("thenable model"); };
        assert.equal(await Promise.resolve(instance), instance);
        instance.dispose();
        instance.dispose();
        assert.equal(released, 1);
      `);
    });

    await context.test("rejects invalid direct models and attempts their construction cleanup", () => {
      check(`
        let released = 0;
        let getterCalls = 0;
        class Parent {
          get then() { getterCalls += 1; return undefined; }
        }
        class Reserved extends Parent {
          constructor(scope) { super(); scope.addCleanup(() => released++); }
          get dispose() { getterCalls += 1; return undefined; }
        }
        class Foreign {
          constructor(scope) { scope.addCleanup(() => released++); return {}; }
        }
        class Sealed {
          constructor(scope) { scope.addCleanup(() => released++); Object.seal(this); }
        }
        class Terminal {
          constructor(scope) { scope.addCleanup(() => released++); scope.dispose(); }
        }
        let reusable;
        class Reused {
          constructor(scope) {
            scope.addCleanup(() => released++);
            if (reusable !== undefined) return reusable;
            reusable = this;
          }
        }
        for (const model of [Reserved, Foreign, Sealed, Terminal]) {
          const definition = Component.define({ identity: { name: "invalid-model" }, model });
          assert.throws(() => Component.create(definition));
        }
        assert.equal(released, 4);
        assert.equal(getterCalls, 0);
        const definition = Component.define({ identity: { name: "reused-model" }, model: Reused });
        const first = Component.create(definition);
        assert.throws(() => Component.create(definition));
        assert.equal(first.lifecycle, "active");
        assert.equal(released, 5);
        first.dispose();
        assert.equal(released, 6);
        assert.throws(() => Component.define({ identity: { name: "both" }, model: Reused, setup() {} }));
        assert.throws(() => Component.define({ identity: { name: "invalid" }, model: () => ({}) }));
      `);
    });
  });
});

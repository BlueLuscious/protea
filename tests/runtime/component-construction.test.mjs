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
        import { Component, ComponentBase, Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
        ${source}
      `], consumer);

      assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr, "");
    }

    await context.test("creation captures the class identity without freezing author state", () => {
      check(`
        const identity = Object.freeze({ name: "counter-1", namespace: "my-ui" });
        const receivedIdentities = [];
        const attempts = [];
        class Counter extends ComponentBase {
          static identity = identity;

          constructor(context) {
            super(context);
            receivedIdentities.push(context.identity);
            attempts.push(Reflect.set(Counter, "identity", Object.freeze({ name: "replacement" })));
          }
        }
        const first = Component.create(Counter, undefined);
        const second = Component.create(Counter, undefined);
        assert.notEqual(first, second);
        assert.equal(first instanceof Counter, true);
        assert.equal(second instanceof Counter, true);
        assert.equal(first.identity, identity);
        assert.equal(second.identity, identity);
        assert.deepEqual(receivedIdentities, [identity, identity]);
        assert.deepEqual(attempts, [false, false]);
        assert.equal(Counter.identity, identity);
        const descriptor = Object.getOwnPropertyDescriptor(Counter, "identity");
        assert.equal(descriptor.value, identity);
        assert.equal(descriptor.writable, false);
        assert.equal(descriptor.configurable, false);
        assert.equal(Object.isFrozen(Counter), false);
        assert.equal(Object.isFrozen(Counter.prototype), false);
        Counter.other = "author-owned";
        assert.equal(Counter.other, "author-owned");
        first.dispose();
        second.dispose();

        class Unnamespaced extends ComponentBase {
          static identity = Object.freeze({ name: "counter" });
        }
        const instance = Component.create(Unnamespaced, undefined);
        assert.equal(Object.hasOwn(instance.identity, "namespace"), false);
        instance.dispose();
      `);
    });

    await context.test("creation accepts structural models and independent copies of Core", async () => {
      await cp(join(installed, "dist"), join(consumer, "second-core"), { recursive: true });

      check(`
        class StructuralModel {
          static identity = Object.freeze({ name: "structural" });
          constructor(context) {
            const { identity, scope, options } = context;
            assert.equal(scope.lifecycle, "active");
            assert.equal(Object.hasOwn(context, "options"), true);
            assert.equal(options, undefined);
            Object.defineProperties(this, {
              identity: { value: identity },
              lifecycle: { get() { return scope.lifecycle; } },
              dispose: { value: scope.dispose },
            });
          }
          read() { return 42; }
        }
        const structural = Component.create(StructuralModel, undefined);
        assert.equal(structural instanceof StructuralModel, true);
        assert.equal(structural instanceof ComponentBase, false);
        assert.equal(structural.identity, StructuralModel.identity);
        assert.equal(structural.read(), 42);
        structural.dispose();
        assert.equal(structural.lifecycle, "disposed");

        const other = await import("./second-core/index.js");
        assert.notEqual(other.ComponentBase, ComponentBase);
        class Model extends ComponentBase {
          static identity = Object.freeze({ name: "local-counter" });
          read() { return 7; }
        }
        class ForeignModel extends other.ComponentBase {
          static identity = Object.freeze({ name: "foreign-counter" });
          read() { return 11; }
        }

        const first = other.Component.create(Model, undefined);
        const second = Component.create(ForeignModel, undefined);
        assert.equal(first instanceof Model, true);
        assert.equal(second instanceof ForeignModel, true);
        assert.equal(first.identity, Model.identity);
        assert.equal(second.identity, ForeignModel.identity);
        assert.equal(first.read(), 7);
        assert.equal(second.read(), 11);
        first.dispose();
        assert.equal(first.lifecycle, "disposed");
        assert.equal(second.lifecycle, "active");
        second.dispose();
      `);
    });

    await context.test("invalid class identity fields are rejected without evaluating metadata accessors or model constructors", () => {
      check(`
        let calls = 0;
        const identity = Object.freeze({ name: "counter" });
        const accessor = () => { calls += 1; return identity; };
        class Missing extends ComponentBase {
          constructor(context) { calls += 1; super(context); }
        }
        class InheritedIdentity extends Missing {}
        Missing.identity = identity;
        class WithIdentityGetter extends ComponentBase {
          static get identity() { return accessor(); }
          constructor(context) { calls += 1; super(context); }
        }

        const malformed = [
          Object.freeze(Object.defineProperty({}, "name", { get: accessor })),
          Object.freeze(Object.defineProperty({ name: "counter" }, "namespace", { get: accessor })),
          Object.freeze(Object.assign(Object.create({ name: "inherited" }), { namespace: "my-ui" })),
          Object.freeze(Object.assign(Object.create({ get namespace() { return accessor(); } }), { name: "counter" })),
          Object.freeze({ name: "counter", namespace: undefined }),
          Object.freeze({ name: "counter", namespace: "Not-valid" }),
          { name: "mutable-counter" },
          undefined,
          null,
          "identity",
          ...["", "Counter", " counter", "counter ", "counter\\n", "two--parts", "ö", 5].map((name) => Object.freeze({ name })),
        ];
        for (const [index, invalidIdentity] of malformed.entries()) {
          class Invalid extends ComponentBase {
            static identity = invalidIdentity;
            constructor(context) { calls += 1; super(context); }
          }
          assert.throws(() => Component.create(Invalid, undefined), TypeError, String(index));
        }

        assert.throws(() => Component.create(WithIdentityGetter, undefined), TypeError);
        assert.throws(() => Component.create(InheritedIdentity, undefined), TypeError);
        assert.throws(() => Component.create(class {}, undefined), TypeError);
        assert.throws(() => Component.create({ identity }, undefined), TypeError);
        const arrow = Object.assign(() => ({}), { identity, prototype: {} });
        for (const invalidModel of [function* () {}, async function* () {}, arrow]) {
          invalidModel.identity = identity;
          assert.throws(() => Component.create(invalidModel, undefined), TypeError);
          const descriptor = Object.getOwnPropertyDescriptor(invalidModel, "identity");
          assert.equal(descriptor.writable, true);
          assert.equal(descriptor.configurable, true);
        }
        assert.equal(calls, 0);
      `);
    });

    await context.test("unrecognised static fields remain outside the component construction protocol", () => {
      check(`
        let reads = 0;
        const accessor = () => { reads += 1; throw new Error("Unknown field was read"); };
        class Model extends ComponentBase {
          static identity = Object.freeze(Object.defineProperty({ name: "extra-fields" }, "extra", {
            get: accessor, enumerable: true,
          }));
          static get setup() { return accessor(); }
          static get extra() { return accessor(); }
          read() { return 17; }
        }
        const instance = Component.create(Model, undefined);
        assert.equal(instance.identity, Model.identity);
        assert.equal(instance.read(), 17);
        assert.equal(reads, 0);
        instance.dispose();
      `);
    });

    await context.test("direct models preserve receivers and descriptors with independent state and lifetime", () => {
      check(`
        class Counter {
          #value;
          constructor(value) { this.#value = value; }
          get value() { return this.#value; }
          increment() { this.#value += 1; }
        }

        const marker = Symbol("counter-marker");
        const releaseStates = [];
        const contexts = [];
        let reads = 0;
        class Model extends ComponentBase {
          static identity = Object.freeze({ name: "counter" });
          #scope;
          #counter;
          label = "initial";
          [marker] = "counter";

          constructor(context) {
            const { scope, options, identity } = context;
            super(context);
            assert.equal(arguments.length, 1);
            contexts.push(context);
            assert.equal(this.identity, identity);
            assert.equal(this.dispose, scope.dispose);
            assert.equal(this.lifecycle, "active");
            assert.equal(Object.isFrozen(options), false);
            assert.equal(Object.isFrozen(scope), true);
            this.#scope = scope;
            scope.addCleanup(() => { releaseStates.push(scope.lifecycle); });
            this.#counter = new Counter(options.initial);
            Object.defineProperty(this, "hidden", { value: "retained" });
          }

          get title() { return this.label; }
          set title(label) { this.label = label; }
          get value() { reads += 1; return this.#counter.value; }
          increment() {
            if (this.#scope.lifecycle !== componentLifecycleStates.active) {
              throw new Error("Counter is disposed");
            }
            this.#counter.increment();
            return this.value;
          }
        }

        const options = { initial: 7 };
        const first = Component.create(Model, options);
        const second = Component.create(Model, options);
        assert.notEqual(contexts[0], contexts[1]);
        assert.notEqual(contexts[0].scope, contexts[1].scope);
        assert.equal(contexts[0].identity, Model.identity);
        assert.equal(contexts[1].identity, Model.identity);
        assert.equal(contexts[0].options, options);
        assert.equal(contexts[1].options, options);
        assert.equal(reads, 0);
        assert.notEqual(first, second);
        assert.equal(first.identity, second.identity);
        assert.equal(Object.getPrototypeOf(first), Model.prototype);
        assert.equal(Object.isSealed(first), true);
        assert.equal(first[marker], "counter");
        assert.equal(first.hidden, "retained");
        assert.equal(Object.keys(first).includes("hidden"), false);
        assert.throws(() => { first.hidden = "write"; });
        first.title = "updated";
        assert.equal(first.title, "updated");
        assert.equal(second.title, "initial");
        assert.throws(() => { first.identity = {}; });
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
        assert.equal(Object.hasOwn(borrowedScope, "identity"), false);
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
        const constructionFailure = new Error("construction failed");
        const cleanupFailure = new Error("release reported failure");
        class Partial extends ComponentBase {
          static identity = Object.freeze({ name: "partially-created" });
          constructor(context) {
            super(context);
            const { scope, options } = context;
            capturedScope = scope;
            scope.addCleanup(() => {
              releases.push(scope.lifecycle);
              scope.dispose();
              throw cleanupFailure;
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
            throw constructionFailure;
          }
        }

        assert.throws(() => Component.create(Partial, { borrowed }), (failure) => {
          assert.equal(failure instanceof AggregateError, true);
          assert.equal(failure.errors.includes(constructionFailure), true);
          const cleanup = failure.errors.find((error) => error instanceof AggregateError);
          assert.deepEqual(cleanup.errors, [cleanupFailure]);
          return true;
        });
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

    await context.test("invalid result shapes are rejected before publication and release the new scope", () => {
      check(`
        let getterCalls = 0;
        const surfaces = [
          { attach(instance) {
            Object.defineProperty(instance, "then", { get() { getterCalls += 1; return undefined; } });
            return instance;
          } },
          { attach(instance) { Object.defineProperty(instance, "then", { value: undefined }); return instance; } },
          { attach() { return Promise.resolve({}); } },
          { attach() { return new (class Foreign {})(); } },
          { attach() { return []; } },
          { attach() { return () => ({}); } },
          { attach(instance) { return Object.preventExtensions(instance); } },
        ];
        let releases = 0;
        for (const [index, surface] of surfaces.entries()) {
          class Invalid extends ComponentBase {
            static identity = Object.freeze({ name: "invalid-surface" });
            constructor(context) {
              super(context);
              const { scope } = context;
              scope.addCleanup(() => {
                assert.equal(scope.lifecycle, componentLifecycleStates.disposed);
                releases += 1;
              });
              return surface.attach(this);
            }
          }
          assert.throws(() => Component.create(Invalid, undefined));
          assert.equal(releases, index + 1);
        }
        assert.equal(getterCalls, 0);
      `);
    });

    await context.test("then added during result validation cannot escape with a mutable descriptor", () => {
      check(`
        let capturedScope;
        let releases = 0;
        class Invalid extends ComponentBase {
          static identity = Object.freeze({ name: "late-then" });
          constructor(context) {
            super(context);
            capturedScope = context.scope;
            capturedScope.addCleanup(() => { releases += 1; });
          }
          get lifecycle() {
            if (!Object.hasOwn(this, "then")) this.then = () => {};
            return super.lifecycle;
          }
        }

        assert.throws(() => Component.create(Invalid, undefined), TypeError);
        assert.equal(capturedScope.lifecycle, "disposed");
        capturedScope.dispose();
        assert.equal(releases, 1);

        class Concealed {
          static identity = Object.freeze({ name: "concealed-then" });
          constructor(context) {
            const { identity, scope } = context;
            capturedScope = scope;
            scope.addCleanup(() => { releases += 1; });
            Object.defineProperties(this, {
              identity: { value: identity },
              lifecycle: { get() { return scope.lifecycle; } },
              dispose: { value: scope.dispose },
            });
            return new Proxy(this, {
              has(target, key) {
                if (key === "then" && Object.isExtensible(target)) {
                  target.then = () => {};
                  return false;
                }
                return Reflect.has(target, key);
              },
            });
          }
        }

        let instance;
        try {
          instance = Component.create(Concealed, undefined);
        } catch (failure) {
          assert.equal(failure instanceof TypeError, true);
          assert.equal(capturedScope.lifecycle, "disposed");
        }
        if (instance !== undefined) {
          assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "then"), {
            value: undefined, writable: false, enumerable: false, configurable: false,
          });
          instance.dispose();
        }
        assert.equal(releases, 2);
      `);
    });

    await context.test("a model cannot publish an instance after ending its constructor scope", () => {
      check(`
        let releases = 0;
        class Terminal extends ComponentBase {
          static identity = Object.freeze({ name: "terminal-at-construction" });
          constructor(context) {
            super(context);
            const { scope } = context;
            scope.addCleanup(() => { releases += 1; });
            scope.dispose();
          }
        }
        assert.throws(() => Component.create(Terminal, undefined));
        assert.equal(releases, 1);
      `);
    });

    await context.test("replacing context fields does not change instance ownership", () => {
      check(`
        const borrowed = Scope.create();
        const receivedScopes = [];
        let releases = 0;
        let borrowedReleases = 0;
        borrowed.addCleanup(() => { borrowedReleases += 1; });

        class Model extends ComponentBase {
          static identity = Object.freeze({ name: "scope-replacement" });
          constructor(context) {
            super(context);
            const { scope, options } = context;
            receivedScopes.push(scope);
            scope.addCleanup(() => { releases += 1; });
            Reflect.set(context, "scope", borrowed);
            Reflect.set(context, "identity", Object.freeze({ name: "foreign-identity" }));

            if (options.endScope) {
              scope.dispose();
            }
          }
        }

        const first = Component.create(Model, { endScope: false });
        assert.equal(first.identity, Model.identity);
        assert.equal(first.lifecycle, componentLifecycleStates.active);
        assert.equal(first.dispose, receivedScopes[0].dispose);
        first.dispose();
        assert.equal(first.lifecycle, componentLifecycleStates.disposed);
        assert.equal(receivedScopes[0].lifecycle, componentLifecycleStates.disposed);
        assert.equal(releases, 1);

        assert.throws(() => Component.create(Model, { endScope: true }));
        assert.equal(receivedScopes[1].lifecycle, componentLifecycleStates.disposed);
        assert.equal(releases, 2);
        assert.equal(borrowed.lifecycle, componentLifecycleStates.active);
        assert.equal(borrowedReleases, 0);
        borrowed.dispose();
        assert.equal(borrowedReleases, 1);
      `);
    });

    await context.test("the component is the exact constructed model with base lifetime and detached operations", () => {
      check(`
        let captured;
        let capturedScope;
        let released = 0;
        class Model extends ComponentBase {
          static identity = Object.freeze({ name: "model" });
          #value;
          constructor(context) {
            super(context);
            const { scope, options } = context;
            this.#value = options.value;
            capturedScope = scope;
            this.read = () => this.#value;
            scope.addCleanup(() => released++);
            captured = this;
          }
          get value() { return this.#value; }
        }
        const instance = Component.create(Model, { value: 7 });
        assert.equal(instance, captured);
        assert.equal(instance instanceof Model, true);
        assert.equal(instance instanceof ComponentBase, true);
        assert.equal(instance.identity, Model.identity);
        assert.equal(instance.value, 7);
        const { read, dispose } = instance;
        assert.equal(read(), 7);
        assert.equal(Object.isSealed(instance), true);
        assert.equal(Object.isFrozen(ComponentBase.prototype), true);
        assert.equal(Object.hasOwn(instance, "value"), false);
        assert.equal(Object.keys(instance).includes("value"), false);
        for (const key of ["identity", "lifecycle", "dispose"]) {
          assert.equal(Object.hasOwn(instance, key), false);
          const descriptor = Object.getOwnPropertyDescriptor(ComponentBase.prototype, key);
          assert.equal(typeof descriptor.get, "function");
          assert.equal(descriptor.set, undefined);
          assert.equal(descriptor.configurable, false);
        }
        assert.equal(dispose, capturedScope.dispose);
        assert.deepEqual(Object.getOwnPropertyDescriptor(instance, "then"), {
          value: undefined, writable: false, enumerable: false, configurable: false,
        });
        Model.prototype.then = () => { throw new Error("thenable model"); };
        assert.equal(await Promise.resolve(instance), instance);
        assert.equal(instance.lifecycle, componentLifecycleStates.active);
        dispose();
        assert.equal(instance.lifecycle, componentLifecycleStates.disposed);
        assert.equal(capturedScope.lifecycle, componentLifecycleStates.disposed);
        dispose();
        assert.equal(released, 1);
      `);
    });

    await context.test("sealing preserves the captured model prototype or finalises the new scope", () => {
      check(`
        let capturedScope;
        let releases = 0;
        function retain(target, context) {
          const { identity, scope } = context;
          capturedScope = scope;
          scope.addCleanup(() => { releases += 1; });
          Object.defineProperties(target, {
            identity: { value: identity },
            lifecycle: { get() { return scope.lifecycle; } },
            dispose: { value: scope.dispose },
          });
        }

        class VirtualPrototype {
          static identity = Object.freeze({ name: "virtual-prototype" });
          constructor(context) {
            const target = {};
            retain(target, context);
            return new Proxy(target, { getPrototypeOf() { return VirtualPrototype.prototype; } });
          }
        }
        class ChangedPrototype {
          static identity = Object.freeze({ name: "changed-prototype" });
          constructor(context) {
            retain(this, context);
            return new Proxy(this, {
              preventExtensions(target) {
                Object.setPrototypeOf(target, Object.prototype);
                return Reflect.preventExtensions(target);
              },
            });
          }
        }

        function ReplacedPrototype(context) {
          retain(this, context);
          return new Proxy(this, {
            preventExtensions(target) {
              const replacement = {};
              Object.setPrototypeOf(target, replacement);
              ReplacedPrototype.prototype = replacement;
              return Reflect.preventExtensions(target);
            },
          });
        }
        ReplacedPrototype.identity = Object.freeze({ name: "replaced-prototype" });

        function ReplacedDuringConstruction(context) {
          retain(this, context);
          const replacement = {};
          Object.setPrototypeOf(this, replacement);
          ReplacedDuringConstruction.prototype = replacement;
        }
        ReplacedDuringConstruction.identity = Object.freeze({ name: "replaced-during-construction" });

        for (const [index, model] of [
          VirtualPrototype, ChangedPrototype, ReplacedPrototype, ReplacedDuringConstruction,
        ].entries()) {
          assert.throws(() => Component.create(model, undefined), TypeError);
          assert.equal(capturedScope.lifecycle, "disposed");
          capturedScope.dispose();
          assert.equal(releases, index + 1);
        }

        class DisposedDuringSealing {
          static identity = Object.freeze({ name: "disposed-during-sealing" });
          constructor(context) {
            retain(this, context);
            return new Proxy(this, {
              preventExtensions(target) {
                context.scope.dispose();
                return Reflect.preventExtensions(target);
              },
            });
          }
        }
        assert.throws(() => Component.create(DisposedDuringSealing, undefined), /leave its scope active/);
        assert.equal(capturedScope.lifecycle, "disposed");
        capturedScope.dispose();
        assert.equal(releases, 5);

        class Forwarded {
          static identity = Object.freeze({ name: "forwarded-model" });
          constructor(context) {
            retain(this, context);
            return new Proxy(this, {});
          }
        }
        const instance = Component.create(Forwarded, undefined);
        assert.equal(Object.getPrototypeOf(instance), Forwarded.prototype);
        assert.equal(instance instanceof Forwarded, true);
        assert.equal(instance.identity, Forwarded.identity);
        assert.equal(instance.lifecycle, "active");
        instance.dispose();
        assert.equal(instance.lifecycle, "disposed");
        assert.equal(releases, 6);
      `);
    });

    await context.test("rejects inconsistent and reused models and attempts their construction cleanup", () => {
      check(`
        let released = 0;
        let getterCalls = 0;
        const borrowed = Scope.create();
        class Reserved extends ComponentBase {
          static identity = Object.freeze({ name: "reserved-model" });
          constructor(context) { super(context); context.scope.addCleanup(() => released++); }
          get then() { getterCalls += 1; return undefined; }
        }
        class WrongIdentity extends ComponentBase {
          static identity = Object.freeze({ name: "wrong-identity" });
          constructor(context) { super(context); context.scope.addCleanup(() => released++); }
          get identity() { return Object.freeze({ name: "wrong" }); }
        }
        class WrongDisposal extends ComponentBase {
          static identity = Object.freeze({ name: "wrong-disposal" });
          constructor(context) { super(context); context.scope.addCleanup(() => released++); }
          get dispose() { return borrowed.dispose; }
        }
        class WrongLifecycle extends ComponentBase {
          static identity = Object.freeze({ name: "wrong-lifecycle" });
          constructor(context) { super(context); context.scope.addCleanup(() => released++); }
          get lifecycle() { return "disposed"; }
        }
        let reusable;
        class Reused extends ComponentBase {
          static identity = Object.freeze({ name: "reused-model" });
          constructor(context) {
            super(context);
            context.scope.addCleanup(() => released++);
            if (reusable !== undefined) return reusable;
            reusable = this;
          }
        }
        for (const model of [Reserved, WrongIdentity, WrongDisposal]) {
          assert.throws(() => Component.create(model, undefined), TypeError);
        }
        assert.throws(() => Component.create(WrongLifecycle, undefined), /leave its scope active/);
        assert.equal(released, 4);
        assert.equal(getterCalls, 0);
        assert.equal(borrowed.lifecycle, "active");
        const first = Component.create(Reused, undefined);
        assert.throws(() => Component.create(Reused, undefined));
        assert.equal(first.lifecycle, "active");
        assert.equal(released, 5);
        first.dispose();
        assert.equal(released, 6);
        borrowed.dispose();
      `);
    });
  });
});

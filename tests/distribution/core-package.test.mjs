import assert from "node:assert/strict";
import { access, cp, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { runNode, withCoreConsumer } from "../shared/core-candidate.mjs";
import { checkConsumerDeclarations, checkConsumerTypes } from "../shared/consumer-types.mjs";

const source = `import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import type { ComponentLifetime, ComponentLifecycleType, ComponentScope, ScopeApi } from "@luscious-garden/protea-core";

interface IStaticExampleComponent {
  readonly lifecycle: ComponentLifecycleType;
  readonly exampleText: string;
  dispose(): void;
}
interface IInteractiveExampleComponent {
  readonly lifecycle: ComponentLifecycleType;
  dispose(): void;
  invokeExampleAction(): void;
}
declare const staticExampleComponent: IStaticExampleComponent;
declare const interactiveExampleComponent: IInteractiveExampleComponent;
declare const missingDisposal: { readonly lifecycle: ComponentLifecycleType };
declare const scope: ComponentScope;
declare const release: () => void;
declare const createScope: () => ComponentScope;
declare function consumeComponent(component: ComponentLifetime): void;
declare function consumeLifecycle(lifecycle: ComponentLifecycleType): void;
declare function consumeText(text: string): void;
declare function consumeVoid(result: void): void;

const staticComponent: ComponentLifetime = staticExampleComponent;
const interactiveComponent: ComponentLifetime = interactiveExampleComponent;
type TOnlySelectedLifecycleStates = Exclude<ComponentLifecycleType, "active" | "disposed"> extends never ? true : false;
const onlySelectedLifecycleStates: TOnlySelectedLifecycleStates = true;
void onlySelectedLifecycleStates;
consumeComponent(staticComponent);
consumeComponent(interactiveComponent);
consumeLifecycle(staticComponent.lifecycle);
consumeLifecycle(interactiveComponent.lifecycle);
consumeLifecycle("active");
consumeLifecycle("disposed");
const initialState: "active" = componentLifecycleStates.active;
const terminalState: "disposed" = componentLifecycleStates.disposed;
consumeLifecycle(initialState);
consumeLifecycle(terminalState);
consumeText(staticExampleComponent.exampleText);
consumeVoid(interactiveExampleComponent.invokeExampleAction());
consumeVoid(staticComponent.dispose());
consumeVoid(interactiveComponent.dispose());
consumeComponent(scope);
consumeVoid(scope.addCleanup(release));
consumeVoid(scope.dispose());
const scopeApi: ScopeApi = Scope;
const createdScope: ComponentScope = scopeApi.create();
consumeComponent(createdScope);
consumeVoid(createdScope.addCleanup(release));
consumeVoid(createdScope.dispose());

// @ts-expect-error Consumers cannot assign the lifecycle through ComponentLifetime.
staticComponent.lifecycle = "disposed";
// @ts-expect-error Mounting is not a lifecycle state.
consumeLifecycle("mounted");
// @ts-expect-error Finalisation is required.
consumeComponent(missingDisposal);
// @ts-expect-error Opening is not universal.
staticComponent.open();
// @ts-expect-error Activation is not universal.
interactiveComponent.activate();
// @ts-expect-error A universal identifier is not required.
staticComponent.id;
// @ts-expect-error A universal event mechanism is not required.
interactiveComponent.events;
// @ts-expect-error The consumer has no implicit browser environment.
document;
// @ts-expect-error The consumer has no implicit Node environment.
process;
// @ts-expect-error Cleanup registration requires a callable release.
scope.addCleanup("release");
// @ts-expect-error Cleanup registration requires an argument.
scope.addCleanup();
// @ts-expect-error Lifetime consumers acquire no cleanup-registration authority.
staticComponent.addCleanup(release);
// @ts-expect-error A lifetime does not implement the resource-owner extension.
const missingCleanup: ComponentScope = staticComponent;
void missingCleanup;
// @ts-expect-error The construction operation cannot be replaced through its public contract.
scopeApi.create = createScope;
// @ts-expect-error Scope construction accepts no configuration.
scopeApi.create({});
// @ts-expect-error Scope construction is available through the create operation.
scopeApi();
// @ts-expect-error Lifecycle vocabulary members cannot be replaced, even by the same literal.
componentLifecycleStates.active = "active";
// @ts-expect-error Mounting is not a member of the closed lifecycle vocabulary.
componentLifecycleStates.mounted;
`;

test("packed Core stands alone and exposes only its foundational surface", async () => {
  await withCoreConsumer("protea-core-consumer-test", async ({ consumer, installed }) => {
    const entries = (await readdir(installed)).sort();

    assert.deepEqual(entries, ["LICENSE", "README.md", "dist", "package.json"]);
    await assert.rejects(access(join(installed, "src")), { code: "ENOENT" });
    await assert.rejects(access(join(installed, "..", "protea-components")), { code: "ENOENT" });

    const manifest = JSON.parse(await readFile(join(installed, "package.json"), "utf8"));

    assert.deepEqual(Object.keys(manifest.exports), ["."]);
    assert.equal(manifest.type, "module");
    assert.equal(manifest.private, true);
    assert.equal(manifest.dependencies, undefined);
    assert.equal(manifest.peerDependencies, undefined);
    assert.equal(manifest.optionalDependencies, undefined);
    assert.deepEqual((await readdir(join(installed, "dist"))).sort(), ["api", "component", "index.d.ts", "index.js", "lifetime"]);
    for (const extension of [".js", ".d.ts"]) {
      for (const obsolete of [
        "contracts/component-setup-context.contract",
        "contracts/component-definition.contract",
        "contracts/component-definition-input.contract",
        "contracts/component-model-context.contract",
        "contracts/component-lifetime.contract",
        "contracts/component-scope.contract",
        "constants/component-lifecycle-states.constant",
        "constants/component-reserved-members.constant",
        "types/component-lifecycle.type",
        "types/component-model.type",
        "types/component-model-constructor.type",
        "types/created-component-instance.type",
        "types/component-instance.type",
        "types/internal/component-model-constraint.type",
        "types/internal/component-model-restrictions.type",
        "types/internal/component-creation-options.type",
        "types/internal/component-model-options.type",
        "types/internal/component-options.type",
        "types/internal/component-options-arguments.type",
        "runtime/component-model.factory",
        "runtime/component-model",
        "runtime/component-model.validator",
        "runtime/component-instance",
        "runtime/component-definition.factory",
        "runtime/component-definition.validator",
        "runtime/component-scope",
      ]) {
        await assert.rejects(access(join(installed, "dist", "component", obsolete + extension)), { code: "ENOENT" });
      }
    }

    const independentCopy = join(installed, "..", "protea-core-copy");
    await cp(await realpath(installed), independentCopy, { recursive: true });
    await writeFile(join(independentCopy, "package.json"), JSON.stringify({
      ...manifest,
      name: "@luscious-garden/protea-core-copy",
    }));

    const runtime = runNode(["--input-type=module", "--eval", `
      import assert from "node:assert/strict";
      const core = await import("@luscious-garden/protea-core");
      const foreign = await import("@luscious-garden/protea-core-copy");
      assert.deepEqual(Object.keys(core).sort(), ["Component", "ComponentBase", "Scope", "componentLifecycleStates"]);
      assert.deepEqual(core.componentLifecycleStates, { active: "active", disposed: "disposed" });
      assert.equal(Object.isFrozen(core.componentLifecycleStates), true);
      assert.deepEqual(Object.keys(core.Component), ["create"]);
      assert.equal(typeof core.Component.create, "function");
      assert.equal(Object.isFrozen(core.Component), true);
      assert.equal(typeof core.ComponentBase, "function");
      assert.equal(typeof core.Scope.create, "function");
      assert.equal(Object.isFrozen(core.Scope), true);

      class ForeignModel extends foreign.ComponentBase {
        static identity = Object.freeze({ name: "foreign-model" });

        constructor(context) {
          super(context);
          this.message = context.options.message;
          context.scope.addCleanup(() => { this.message = ""; });
        }
      }

      const instance = core.Component.create(ForeignModel, { message: "foreign" });
      assert.equal(instance instanceof ForeignModel, true);
      assert.equal(instance instanceof foreign.ComponentBase, true);
      assert.equal(instance instanceof core.ComponentBase, false);
      assert.equal(instance.identity, ForeignModel.identity);
      assert.equal(instance.lifecycle, "active");
      assert.equal(instance.message, "foreign");
      const { dispose } = instance;
      dispose();
      assert.equal(instance.lifecycle, "disposed");
      assert.equal(instance.message, "");

      const privatePaths = [
        "api", "component", "lifetime", "capabilities", "capabilities/openable", "families", "families/button",
        "families/modal", "families/sidebar", "shared", "package.json", "dist/index.js",
        "dist/api/component.api.js", "dist/api/scope.api.js", "dist/lifetime/runtime/component-scope.js",
        "dist/component/runtime/component-instance.factory.js", "dist/component/runtime/component.validator.js",
        "dist/component/runtime/component.base.js", "dist/component/runtime/component-definition.factory.js",
        "dist/component/runtime/component-model.js", "dist/component/runtime/component-model.validator.js",
        "dist/component/runtime/component-instance.js",
        "dist/component/types/component.type.js", "dist/component/types/component-instance.type.js",
        "dist/component/types/component-model.type.js", "dist/component/types/component-model-constructor.type.js",
        "dist/component/types/created-component-instance.type.js",
        "dist/component/contracts/component-context.contract.js", "dist/component/contracts/component-instance.contract.js",
        "dist/lifetime/contracts/component-lifetime.contract.js", "dist/lifetime/contracts/component-scope.contract.js",
        "dist/lifetime/types/component-lifecycle.type.js", "dist/lifetime/constants/component-lifecycle-states.constant.js",
        "dist/shared/runtime/observation-listeners.js", "dist/families/button/contracts/button-instance.contract.js",
        "dist/families/button/runtime/button.model.js",
      ];
      for (const suffix of privatePaths) {
        await assert.rejects(import("@luscious-garden/protea-core/" + suffix), { code: "ERR_PACKAGE_PATH_NOT_EXPORTED" });
      }
    `], consumer);

    assert.equal(runtime.status, 0, runtime.stderr);
    assert.equal(runtime.stdout, "");
    assert.equal(runtime.stderr, "");

    await checkConsumerTypes(consumer, {
      "consumer.ts": source,
      "component-consumer.ts": await readFile(new URL("./component-consumer.test.ts", import.meta.url), "utf8"),
      "cross-copy.ts": `
import { Component, ComponentBase as LocalBase } from "@luscious-garden/protea-core";
import type { ComponentInstance } from "@luscious-garden/protea-core";
import { ComponentBase } from "@luscious-garden/protea-core-copy";
import type { ComponentContext } from "@luscious-garden/protea-core-copy";

class ForeignModel extends ComponentBase<{ message: string }> {
  static readonly identity = Object.freeze({ name: "foreign-model" });

  readonly message: string;

  constructor(context: ComponentContext<{ message: string }>) {
    super(context);
    this.message = context.options.message;
  }
}

const foreign: ForeignModel = Component.create(ForeignModel, { message: "foreign" });
const common: ComponentInstance = foreign;
common.dispose();
// @ts-expect-error A second package's base class has different private members.
const localBase: LocalBase<{ message: string }> = foreign;
void localBase;
// @ts-expect-error A foreign structural model still has typed options.
Component.create(ForeignModel, { message: 1 });
`,
    });

    await checkConsumerDeclarations(consumer, {
      "author.ts": `
import { Component, ComponentBase, type ComponentContext, type ComponentInstance, type ComponentType } from "@luscious-garden/protea-core";

export class NoticeModel extends ComponentBase<{ message: string }> {
  static readonly identity = Object.freeze({ name: "notice" });

  readonly message: string;

  constructor(context: ComponentContext<{ message: string }>) {
    super(context);
    this.message = context.options.message;
  }
}

export class EmptyModel extends ComponentBase {
  static readonly identity = Object.freeze({ name: "empty" });
}

export class OptionalModel extends ComponentBase<{ message: string } | undefined> {
  static readonly identity = Object.freeze({ name: "optional" });

  readonly message: string;

  constructor(context: ComponentContext<{ message: string } | undefined>) {
    super(context);
    this.message = context.options?.message ?? "";
  }
}

export class GenericModel<Value> extends ComponentBase<{ value: Value }> {
  static readonly identity = Object.freeze({ name: "generic" });

  readonly value: Value;

  constructor(context: ComponentContext<{ value: Value }>) {
    super(context);
    this.value = context.options.value;
  }
}

export const notice = Component.create(NoticeModel, { message: "Saved" });
export const empty = Component.create(EmptyModel, undefined);
export const optional = Component.create(OptionalModel, undefined);
export const annotatedModel: ComponentType<{ message: string }, ComponentInstance & { readonly message: string }> = NoticeModel;
export const annotated = Component.create(annotatedModel, { message: "Typed" });
export const numeric = Component.create<{ value: number }, GenericModel<number>>(GenericModel, { value: 1 });
export const TextModel = GenericModel<string>;
export const textInstance = Component.create(TextModel, { value: "text" });
`,
    }, (outDir) => `
import { Component, type ComponentInstance, type ComponentType } from "@luscious-garden/protea-core";
import {
  NoticeModel, EmptyModel, OptionalModel, GenericModel, TextModel,
  notice, empty, optional, annotatedModel, annotated, numeric, textInstance,
} from "./${outDir}/author.js";

const model: ComponentType<{ message: string }, ComponentInstance & { readonly message: string }> = NoticeModel;
const created: NoticeModel = notice;
const metadata: ComponentInstance = notice;
const generic: GenericModel<number> = numeric;
const general: ComponentInstance = numeric;
const annotatedType: ComponentInstance = annotated;
const annotatedText: string = annotated.message;
const specialised: string = textInstance.value;
const message: string = optional.message;
const reused: string = Component.create<{ value: string }, GenericModel<string>>(GenericModel, { value: "reused" }).value;
empty.dispose();
Component.create(NoticeModel, { message: "Another" });
Component.create(OptionalModel, undefined);
Component.create(OptionalModel, { message: "Another" });
Component.create(EmptyModel, undefined);
Component.create(annotatedModel, { message: "Another" });
Component.create(TextModel, { value: "Another" });
// @ts-expect-error Explicit model annotations preserve downstream option types.
Component.create(annotatedModel, { message: 1 });
// @ts-expect-error A specialised constructor keeps its domain downstream.
Component.create(TextModel, { value: 1 });
// @ts-expect-error Required options remain required downstream.
Component.create(NoticeModel);
// @ts-expect-error Optional values require an explicit argument downstream.
Component.create(OptionalModel);
// @ts-expect-error Empty models require an explicit argument downstream.
Component.create(EmptyModel);
// @ts-expect-error Empty models do not accept unrelated configuration.
Component.create(EmptyModel, {});
// @ts-expect-error Creation returns the explicitly specialised value type.
const invalid: string = numeric.value;
// @ts-expect-error The common structural contract does not expose additional feature operations.
metadata.message;
// @ts-expect-error There is no separate model wrapper downstream.
notice.model;
void [model, created, metadata, generic, general, annotatedType, annotatedText, specialised, message, reused, invalid];
`);
  });
});

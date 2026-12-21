import { Component, ComponentBase, Scope } from "@luscious-garden/protea-core";
import type {
  ComponentApi,
  ComponentContext,
  ComponentIdentity,
  ComponentInstance,
  ComponentLifetime,
  ComponentLifecycleType,
  ComponentType,
  ComponentScope,
  ScopeApi,
} from "@luscious-garden/protea-core";

// @ts-expect-error An archive module does not become a public TypeScript entrypoint.
import { Component as privateComponent } from "@luscious-garden/protea-core/dist/api/component.api.js";
// @ts-expect-error Component types are published from the public root only.
export type { ComponentType as PrivateComponentType } from "@luscious-garden/protea-core/dist/component/types/component.type.js";
// @ts-expect-error The context contract is published from the public root only.
export type { ComponentContext as PrivateContext } from "@luscious-garden/protea-core/dist/component/contracts/component-context.contract.js";
// @ts-expect-error The instance contract is published from the public root only.
export type { ComponentInstance as PrivateInstance } from "@luscious-garden/protea-core/dist/component/contracts/component-instance.contract.js";
// @ts-expect-error Import the component base from the public root only.
export { ComponentBase as PrivateRuntimeBase } from "@luscious-garden/protea-core/dist/component/runtime/component.base.js";
// @ts-expect-error The lifetime contract is published from the public root only.
export type { ComponentLifetime as PrivateLifetime } from "@luscious-garden/protea-core/dist/lifetime/contracts/component-lifetime.contract.js";
// @ts-expect-error Standalone scope runtime remains private.
export { ComponentScope as PrivateRuntimeScope } from "@luscious-garden/protea-core/dist/lifetime/runtime/component-scope.js";
// @ts-expect-error The property bag definition is no longer a public contract.
export type { ComponentDefinition } from "@luscious-garden/protea-core";
// @ts-expect-error The former definition input is no longer public.
export type { ComponentDefinitionInput } from "@luscious-garden/protea-core";
// @ts-expect-error The previous model context has been replaced.
export type { ComponentModelContext } from "@luscious-garden/protea-core";
// @ts-expect-error The setup authoring context is no longer public.
export type { ComponentSetupContext } from "@luscious-garden/protea-core";
// @ts-expect-error The instance intersection alias is no longer public.
export type { ComponentInstanceType } from "@luscious-garden/protea-core";
// @ts-expect-error The creation-result alias is no longer public.
export type { CreatedComponentInstanceType } from "@luscious-garden/protea-core";
// @ts-expect-error The former constructor alias is no longer public.
export type { ComponentModelConstructorType } from "@luscious-garden/protea-core";
// @ts-expect-error The former base class name is no longer public.
export { ComponentModel } from "@luscious-garden/protea-core";
// @ts-expect-error The former constructor type name is no longer public.
export type { ComponentModelType } from "@luscious-garden/protea-core";

const api: ComponentApi = Component;
const scopes: ScopeApi = Scope;
const scope: ComponentScope = scopes.create();
const identity: ComponentIdentity = Object.freeze({ namespace: "example", name: "notice" });
const receiveMessage = Symbol("receive-message");

class NoticeModel extends ComponentBase<{ message: string }> {
  static readonly identity = identity;

  #message: string;

  constructor(context: ComponentContext<{ message: string }>) {
    super(context);
    this.#message = context.options.message;
    context.scope.addCleanup(() => { this.#message = ""; });
  }

  get message(): string {
    return this.#message;
  }

  readonly [receiveMessage] = (next: string): void => { this.#message = next; };
}

const notice = api.create(NoticeModel, { message: "Saved" });
const exactNotice: NoticeModel = notice;
const sharedInstance: ComponentInstance = notice;
const lifetime: ComponentLifetime = notice;
const message: string = notice.message;
const update: void = notice[receiveMessage]("Ready");
const instanceIdentity: ComponentIdentity = notice.identity;
const detachedDispose: () => void = notice.dispose;
void [exactNotice, sharedInstance, lifetime, message, update, instanceIdentity, detachedDispose, privateComponent];
// @ts-expect-error A general instance exposes only the common component contract.
sharedInstance.message;
// @ts-expect-error A general instance does not expose cleanup registration.
sharedInstance.addCleanup(() => {});

class OptionalNotice extends ComponentBase<{ message: string } | undefined> {
  static readonly identity = Object.freeze({ name: "optional-notice" });

  readonly message: string;

  constructor(context: ComponentContext<{ message: string } | undefined>) {
    super(context);
    this.message = context.options?.message ?? "";
  }
}

Component.create(OptionalNotice, undefined).message.toUpperCase();
Component.create(OptionalNotice, { message: "Sent" });

class EmptyModel extends ComponentBase {
  static readonly identity = Object.freeze({ name: "empty" });
}

Component.create(EmptyModel, undefined).dispose();

class ScopeOnlyModel extends ComponentBase {
  static readonly identity = Object.freeze({ name: "scope-only" });

  constructor(context: ComponentContext) {
    super(context);
    context.scope.addCleanup(() => {});
    const noOptions: void = context.options;

    // @ts-expect-error The context identity is readonly.
    context.identity = identity;
    // @ts-expect-error The context scope is readonly.
    context.scope = Scope.create();
    // @ts-expect-error The context options are readonly.
    context.options = undefined;
    void noOptions;
  }
}

Component.create(ScopeOnlyModel, undefined).dispose();

// @ts-expect-error The required constructor options cannot be omitted.
Component.create(NoticeModel);
// @ts-expect-error Optional values still require an explicit creation argument.
Component.create(OptionalNotice);
// @ts-expect-error Empty models explicitly receive undefined.
Component.create(EmptyModel);
// @ts-expect-error Scope-only models explicitly receive undefined.
Component.create(ScopeOnlyModel);
// @ts-expect-error The constructor fixes the option types.
Component.create(NoticeModel, { message: 42 });
// @ts-expect-error Unrelated fields cannot extend the constructor's accepted options.
Component.create(NoticeModel, { message: "Saved", unrelated: true });
// @ts-expect-error Optional configuration does not permit an unrelated value.
Component.create(OptionalNotice, false);
// @ts-expect-error A constructor without options does not accept a configuration object.
Component.create(EmptyModel, {});
// @ts-expect-error A scope-only model does not accept a configuration object.
Component.create(ScopeOnlyModel, {});
// @ts-expect-error The public API no longer accepts definition records.
Component.create({ identity, model: NoticeModel }, { message: "Saved" });
// @ts-expect-error The former definition operation is no longer public.
Component.define({ identity, model: NoticeModel });
// @ts-expect-error An instance is not a construction constructor.
Component.create(notice, { message: "Saved" });

class MissingIdentityModel extends ComponentBase {}

class IncompleteIdentityModel extends ComponentBase {
  static readonly identity = Object.freeze({ namespace: "example" });
}

class UndefinedNamespaceModel extends ComponentBase {
  static readonly identity = Object.freeze({ name: "explicit-undefined", namespace: undefined });
}

class MissingLifetimeModel {
  static readonly identity = identity;
}

class PositionalModel extends ComponentBase<{ message: string }> {
  static readonly identity = identity;

  constructor(owner: ComponentScope, options: { message: string }) {
    super({ identity, scope: owner, options });
  }
}

// @ts-expect-error A component class provides logical identity.
Component.create(MissingIdentityModel, undefined);
// @ts-expect-error An identity requires a name.
Component.create(IncompleteIdentityModel, undefined);
// @ts-expect-error An unnamespaced identity omits the namespace field.
Component.create(UndefinedNamespaceModel, undefined);
// @ts-expect-error A constructed model implements the structural instance contract.
Component.create(MissingLifetimeModel, undefined);
// @ts-expect-error Constructors receive a context rather than positional scope and options.
Component.create(PositionalModel, { message: "legacy" });
// @ts-expect-error An ordinary factory function is not a constructor.
Component.create(() => notice, undefined);
// @ts-expect-error An asynchronous author does not supply a component constructor.
Component.create(async () => notice, undefined);
// @ts-expect-error A model's static identity is readonly.
NoticeModel.identity = identity;
// @ts-expect-error An instance's own identity is readonly.
notice.identity = identity;
// @ts-expect-error The logical identity's name is readonly.
notice.identity.name = "different";
// @ts-expect-error An instance's lifecycle is readonly.
notice.lifecycle = "disposed";
// @ts-expect-error Consumers cannot replace the common disposal operation.
notice.dispose = () => {};
// @ts-expect-error Cleanup registration is not exposed on an instance.
notice.addCleanup(() => {});
// @ts-expect-error The inferred accessor is readonly.
notice.message = "Changed";
// @ts-expect-error The inferred method retains its parameter type.
notice[receiveMessage](42);
// @ts-expect-error Author-defined models do not acquire unrelated family operations.
notice.activate();
// @ts-expect-error Instances do not expose a separate model wrapper.
notice.model;
// @ts-expect-error Instances do not expose a separate definition object.
notice.definition;
// @ts-expect-error Cleanup registration cannot be overwritten through the scope view.
scope.addCleanup = () => {};
// @ts-expect-error Scope finalisation cannot be overwritten through the scope view.
scope.dispose = () => {};
// @ts-expect-error Standalone scopes carry no component identity.
const scopeInstance: ComponentInstance = scope;
void scopeInstance;

// Independently authored structural instances participate without inheriting the base.
class DirectNotice implements ComponentInstance {
  static readonly identity = Object.freeze({ name: "direct-notice" });

  readonly #scope: ComponentScope;
  readonly identity: ComponentIdentity;
  readonly dispose: () => void;
  readonly message: string;

  constructor({ identity, scope, options }: ComponentContext<{ message: string }>) {
    this.#scope = scope;
    this.identity = identity;
    this.dispose = scope.dispose;
    this.message = options.message;
  }

  get lifecycle(): ComponentLifecycleType {
    return this.#scope.lifecycle;
  }

  readonly isActive = () => this.lifecycle === "active";
}

const directConstructor: ComponentType<{ message: string }, DirectNotice> = DirectNotice;
const explicitlyTyped: ComponentType<
  { message: string },
  ComponentInstance & { readonly message: string; readonly isActive: () => boolean }
> = DirectNotice;
const typedInstance = Component.create(explicitlyTyped, { message: "typed" });
const typedMessage: string = typedInstance.message;
const typedActive: boolean = typedInstance.isActive();
const typedCommon: ComponentInstance = typedInstance;
const modelNotice: DirectNotice = Component.create(directConstructor, { message: "direct" });
void [typedMessage, typedActive, typedCommon, modelNotice];
// @ts-expect-error Explicit constructor annotations preserve the required options.
Component.create(explicitlyTyped);
// @ts-expect-error Explicit annotations preserve the public instance boundary.
typedInstance.addCleanup(() => {});
// @ts-expect-error A typed model receives one context argument rather than positional scope and options.
new directConstructor(scope, { message: "legacy" });
// @ts-expect-error Direct constructor options determine the value domain.
Component.create(DirectNotice, { message: 42 });

function factoryFor<Options, Instance extends ComponentInstance>() {
  return Component.create<Options, Instance>;
}

const createNotice = factoryFor<{ message: string }, DirectNotice>();
createNotice(DirectNotice, { message: "Forwarded" }).message.toUpperCase();
// @ts-expect-error Generic forwarding retains the options accepted by the constructor.
createNotice(DirectNotice, { message: 42 });

// A choice of constructors needs an explicit option domain valid for every possibility.
declare const textOrCount: typeof DirectNotice | ComponentType<{ count: number }>;
Component.create<{ message: string; count: number }>(textOrCount, { message: "Both", count: 1 });
// @ts-expect-error One possible model requires a count.
Component.create<{ message: string; count: number }>(textOrCount, { message: "Text only" });
// @ts-expect-error One possible model requires a message.
Component.create<{ message: string; count: number }>(textOrCount, { count: 1 });
// @ts-expect-error A domain accepted by only one model cannot support either constructor.
Component.create<{ message: string }>(textOrCount, { message: "Text only" });

declare const requiredOrOptional: typeof DirectNotice | typeof OptionalNotice;
Component.create<{ message: string }>(requiredOrOptional, { message: "Required" });
// @ts-expect-error Every model must accept omission for undefined options to be valid.
Component.create<{ message: string } | undefined>(requiredOrOptional, undefined);

declare const optionalChoice: typeof OptionalNotice | ComponentType<{ count: number } | undefined>;
Component.create<{ message: string; count: number } | undefined>(optionalChoice, undefined);
Component.create<{ message: string; count: number } | undefined>(optionalChoice, { message: "Both", count: 1 });
// @ts-expect-error Provided options still have to satisfy every possible model.
Component.create<{ message: string; count: number } | undefined>(optionalChoice, { message: "Text only" });

declare const textOrNumber: ComponentType<string> | ComponentType<number>;
// @ts-expect-error Disjoint option domains require the author to select a constructor first.
Component.create(textOrNumber, "Text only");
// @ts-expect-error Neither constructor accepts undefined options.
Component.create(textOrNumber, undefined);

class GenericModel<Value> extends ComponentBase<{ value: Value }> {
  static readonly identity = Object.freeze({ name: "generic-model" });

  readonly value: Value;

  constructor(context: ComponentContext<{ value: Value }>) {
    super(context);
    this.value = context.options.value;
  }
}

const genericInstance = Component.create<{ value: number }, GenericModel<number>>(GenericModel, { value: 1 });
const genericValue: number = genericInstance.value;
const reused = Component.create<{ value: string }, GenericModel<string>>(GenericModel, { value: "second" });
const reusedValue: string = reused.value;
const genericView: GenericModel<number> = genericInstance;
const specialisedConstructor = GenericModel<string>;
const concreteValue: string = Component.create(specialisedConstructor, { value: "specialised" }).value;
// @ts-expect-error Explicit generic creation constrains the value domain.
Component.create<{ value: number }, GenericModel<number>>(GenericModel, { value: "wrong" });
// @ts-expect-error A specialised constructor retains its options.
Component.create(specialisedConstructor, { value: 2 });
// @ts-expect-error A specialised constructor still requires its options.
Component.create(specialisedConstructor);
void [genericValue, reusedValue, genericView, concreteValue];

import { Component, Scope } from "@luscious-garden/protea-core";
import type {
  ComponentApi,
  ComponentDefinition,
  ComponentDefinitionInput,
  ComponentIdentity,
  ComponentInstance,
  ComponentLifetime,
  ComponentScope,
  ScopeApi,
} from "@luscious-garden/protea-core";

// @ts-expect-error A module inside the archive does not become a public TypeScript entrypoint.
import { Component as privateComponent } from "@luscious-garden/protea-core/dist/api/component.api.js";
// @ts-expect-error The setup authoring context is no longer part of the Core protocol.
export type { ComponentSetupContext } from "@luscious-garden/protea-core";

const api: ComponentApi = Component;
const scopes: ScopeApi = Scope;
const scope: ComponentScope = scopes.create();
const identity: ComponentIdentity = { namespace: "example", name: "notice" };
const receiveMessage = Symbol("receive-message");

const definition = api.define({
  identity,

  model: class {
    #message: string;

    constructor(scope: ComponentScope, options: { message: string }) {
      this.#message = options.message;
      scope.addCleanup(() => { this.#message = ""; });
    }

    get message(): string { return this.#message; }
    readonly [receiveMessage] = (next: string): void => { this.#message = next; };
  },
});

const notice = Component.create(definition, { message: "Saved" });
const sameDefinition: ComponentInstance<typeof definition> = notice;
const sharedInstance: ComponentInstance = notice;
const lifetime: ComponentLifetime = notice;
const message: string = notice.message;
const update: void = notice[receiveMessage]("Ready");
void [sameDefinition, sharedInstance, lifetime, message, update, privateComponent];

const optionalInput: ComponentDefinitionInput<{ message: string } | undefined, { message: string }> = {
  identity: { name: "optional-notice" },

  model: class {
    readonly message: string;

    constructor(_scope: ComponentScope, options?: { message: string }) {
      this.message = options?.message ?? "";
    }
  },
};
const optionalDefinition: ComponentDefinition<{ message: string } | undefined, { message: string }> =
  Component.define(optionalInput);
Component.create(optionalDefinition).message.toUpperCase();
Component.create(optionalDefinition, undefined);
Component.create(optionalDefinition, { message: "Sent" });

const emptyDefinition = Component.define({
  identity: { name: "empty", namespace: undefined },
  model: class {},
});
const empty = Component.create(emptyDefinition);
empty.dispose();

// @ts-expect-error The required constructor options cannot be omitted.
Component.create(definition);
// @ts-expect-error The definition fixes the option types.
Component.create(definition, { message: 42 });
// @ts-expect-error Option omission does not permit an unrelated value.
Component.create(optionalDefinition, false);
// @ts-expect-error A constructor without options does not accept a configuration object.
Component.create(emptyDefinition, {});
// @ts-expect-error An identity without a name is incomplete.
Component.define({ identity: { namespace: "example" }, model: class {} });
// @ts-expect-error A prepared definition must carry a construction constructor.
Component.create({ identity });
// @ts-expect-error Core owns the definition reference.
Component.define({ identity, model: class { readonly definition = definition; } });
// @ts-expect-error Core owns the lifecycle getter.
Component.define({ identity, model: class { readonly lifecycle = "active"; } });
// @ts-expect-error Core owns finalisation.
Component.define({ identity, model: class { dispose() {} } });
// @ts-expect-error A synchronous surface may not declare then, even as undefined.
Component.define({ identity, model: class { readonly then = undefined; } });
// @ts-expect-error Asynchronous constructors cannot furnish a synchronous surface.
Component.define({ identity, model: async () => ({ message: "Saved" }) });
// @ts-expect-error A setup authoring callback is not a constructor definition.
Component.define({ identity, setup() { return {}; } });
// @ts-expect-error Consumers cannot replace the prepared constructor.
definition.model = class { readonly message = "Replaced"; [receiveMessage]() {} };
// @ts-expect-error Consumers cannot rename a prepared definition.
definition.identity.name = "different";
// @ts-expect-error A model's definition association is readonly.
notice.definition = definition;
// @ts-expect-error A model's lifecycle is readonly.
notice.lifecycle = "disposed";
// @ts-expect-error Consumers cannot replace the common disposal operation.
notice.dispose = () => {};
// @ts-expect-error Cleanup registration is not available on the public instance.
notice.addCleanup(() => {});
// @ts-expect-error The constructor's inferred accessor is readonly.
notice.message = "Changed";
// @ts-expect-error The inferred method retains its parameter type.
notice[receiveMessage](42);
// @ts-expect-error Author-defined models do not acquire family operations.
notice.activate();
// @ts-expect-error Cleanup registration cannot be overwritten through the scope view.
scope.addCleanup = () => {};
// @ts-expect-error Scope finalisation cannot be overwritten through the scope view.
scope.dispose = () => {};
// @ts-expect-error Standalone scopes have no component definition.
scope.definition;

// Direct constructor definitions preserve typed options and public operations.
class DirectNotice {
  readonly #scope: ComponentScope;
  readonly message: string;

  constructor(scope: ComponentScope, options: { message: string }) {
    this.#scope = scope;
    this.message = options.message;
  }

  readonly isActive = () => this.#scope.lifecycle === "active";
}

const modelDefinition = Component.define({ identity, model: DirectNotice });
const modelNotice = Component.create(modelDefinition, { message: "direct" });
const modelMessage: string = modelNotice.message;
const modelActive: boolean = modelNotice.isActive();
const commonModel: ComponentInstance = modelNotice;
void [modelMessage, modelActive, commonModel];
// @ts-expect-error Direct constructor options remain required.
Component.create(modelDefinition);
// @ts-expect-error Direct constructor options determine the value domain.
Component.create(modelDefinition, { message: 42 });
// @ts-expect-error Core reserves definition on the public instance.
Component.define({ identity, model: class { readonly definition = {}; } });
// @ts-expect-error Model definitions forbid a thenable instance.
Component.define({ identity, model: class { readonly then = undefined; } });
// @ts-expect-error A static factory function is not a model constructor.
Component.define({ identity, model: () => ({}) });
// @ts-expect-error The single construction protocol rejects mixed model and setup input.
Component.define({ identity, model: DirectNotice, setup() { return {}; } });

const mixed = { identity, model: DirectNotice, setup() { return {}; } };
// @ts-expect-error Known setup fields also invalidate a non-literal authoring input.
Component.define(mixed);

class GenericModel<Value> {
  readonly value: Value;

  constructor(_scope: ComponentScope, options: { value: Value }) {
    this.value = options.value;
  }
}

const genericDefinition = Component.define({ identity, model: GenericModel });
const GenericConstructor: typeof GenericModel = genericDefinition.model;
const genericInstance = Component.create<{ value: number }, { readonly value: number }>(genericDefinition, { value: 1 });
const genericValue: number = genericInstance.value;
void [GenericConstructor, genericValue];

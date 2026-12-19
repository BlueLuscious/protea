# Component Runtime

Status: **Definition preparation, instance construction and scope runtime implemented**

The `src/component/runtime/` feature prepares definitions, creates private lifetime owners and
constructs model instances. The [Core API](../../api/index.md) exposes these
operations. The [component contracts](../index.md) own identity, lifetime and cleanup semantics.

## Runtime responsibilities

| Internal class | Responsibility | Result |
| --- | --- | --- |
| [`ComponentDefinitionFactory`](../../../../../../packages/core/src/component/runtime/component-definition.factory.ts) | Inspects own data fields, validates identity and captures the model constructor. | Frozen definition and identity records. |
| [`ComponentInstanceFactory`](../../../../../../packages/core/src/component/runtime/component-instance.factory.ts) | Validates the definition, constructs its model with a fresh scope and installs the common members. Owns cleanup if construction fails. | Sealed model instance. |
| [`ComponentScope`](../../../../../../packages/core/src/component/runtime/component-scope.ts) | Holds one lifetime and its registered releases. | Frozen scope view with lifecycle, cleanup registration and disposal. |

## Definition preparation

`Component.define` accepts a `ComponentDefinitionInput` containing `identity` and `model`.
It reads recognised own data fields without invoking getters, validates the identity and model
constructor and copies the identity. Each call returns a fresh frozen definition with a frozen
identity and the captured constructor reference. The constructor runs during creation. The
author owns its prototype and other reachable values.

The model must supply an own data `prototype` whose value is an object. Definition preparation
checks constructability without executing the model constructor. For a structurally prepared
definition, the construction call itself verifies constructability within the protected scope.

`Component.create` requires a frozen definition container with own data fields for `model` and
valid frozen identity. Core validates that shape and retains the exact supplied definition.
The identity's name and any present namespace must be own data properties with valid string
values. An unnamespaced prepared identity omits `namespace`. A present `namespace` with value
`undefined` fails validation.
Structurally conforming definitions from another compatible Core copy are permitted. Pass mutable
authoring input through `define` to prepare it. Runtime validation checks the frozen protocol.

Prepared structural definitions may retain additional own fields. The recognised fields define
the construction protocol. Core retains the definition reference and rejects an own or inherited
`setup` field in authored and prepared definitions, including undefined values and mixed inputs.

## Model constructor and options

The model provides a constructor that receives Core's frozen scope view and the options for one
creation, in that order. It may omit unused parameters. Define a model with the public members
its consumers need and use private members or collaborators for its internal state. The
constructor receives the scope before Core installs the instance's common members.

Options are borrowed for this call. Core neither retains nor merges them on the instance.
The author validates and captures configuration before acquiring resources and decides what to
copy or intentionally borrow. The initial empty scope has no external resources or callbacks.

## Construction and failed preparation

Construction is synchronous.

1. Validate the prepared definition shape and capture its model constructor before acquiring an instance scope.
2. Create a fresh private lifetime owner and its stable scope view.
3. Invoke the constructor once with that scope and the options. The author validates options,
   creates per-instance behaviour and registers
   acquired release obligations on that scope. Scope registration does not acquire ownership of
   borrowed authorities, controls or models.
4. Require an extensible instance with the model constructor's prototype. Reject reserved names
   on the instance or its prototype chain. Check that its lifetime remains active.
5. Install the protected common members and seal the instance. Check the scope remains active
   before returning the same model instance.
6. On any failure after scope acquisition, finalise that scope and attempt every registered
   release before reporting failure. Return no partial instance and preserve unrelated lifetimes.

Finishing the scope during construction makes creation fail. Cleanup failures cannot reactivate it
or prevent the other required attempts. Core reports construction and cleanup failure without a
promised error class, identity or aggregation shape. Effects the author performed outside the
scope's registered obligations remain that author's responsibility.

Constructors must finish synchronously and leave the model's scope active. An incompatible
prototype, non-extensible model or reserved member triggers failure and cleanup. Asynchronous
work started by the author outside the scope's registered releases remains their responsibility.

## Public model instance

Core returns the class instance itself, preserving its prototype, private state, own properties
and inherited methods and accessors. Inherited getters remain readable through ordinary property
access and absent from `Object.keys`, spread and own-property descriptor inspection. Own members
retain their enumerability; the instance's own keys also include the enumerable common members.

`definition` is a fixed readonly reference,
`lifecycle` is a getter over the private lifetime and `dispose` is a fixed operation over that same
owner. These members are non-configurable and cannot be replaced. Lifetime callable contracts
use readonly properties, including `dispose` and scope `addCleanup`, so ordinary typed assignment
is rejected as well. The scope view is a frozen container backed by the private lifetime owner.
Core captures the scope's disposal operation before running author code. Sealing prevents
additional own members and makes own properties non-configurable. Writable data, setters and
mutable nested state remain usable. A method invoked through the instance receives that model
as its receiver. Authors bind methods or use arrow functions where the operation promises
detached use. The model's author retains ownership of its prototype.

Core rejects own or inherited `definition`, `lifecycle`, `dispose` and `then`, including
non-enumerable properties and getters. The same reserved-member list drives the runtime and type
restriction. Core installs a non-enumerable, non-replaceable `then` property with value `undefined`
so thenable assimilation stays disabled even if the author later modifies its prototype.
Validation skips getter invocation; a proxy's traps may run. Type checking catches known
collisions while runtime validation also covers JavaScript and widened types.

## Author responsibilities

A model may retain its scope for terminal checks. Core protects the common lifetime operations.
Authors define and enforce which custom actions and reads are permitted after disposal. Only
the lifetime owner may initiate disposal, including when a scope view is available to a borrowed
collaborator. Allocate per-instance state and resources in the constructor and document any intentionally
shared collaborators. Follow the [terminal cleanup protocol](../index.md#finalisation-and-ownership).

## Verification boundary

The [Core quality guide](../../quality.md) records public declaration and packed runtime checks
for this protocol.

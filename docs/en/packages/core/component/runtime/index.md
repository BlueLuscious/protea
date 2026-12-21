# Component Runtime

Status: **Direct component construction, validation and failure cleanup implemented**

The `src/component/runtime/` feature constructs concrete components with independent scopes.
The [Core API](../../api/index.md) exposes creation and the [component contracts](../index.md)
own the authoring surface. The [lifetime feature](../../lifetime/index.md) owns the scope runtime.

## Runtime responsibilities

| Class | Responsibility |
| --- | --- |
| [`ComponentBase`](../../../../../../packages/core/src/component/runtime/component.base.ts) | Reusable authoring base holding identity and scope-backed lifetime operations. |
| [`ComponentValidator`](../../../../../../packages/core/src/component/runtime/component.validator.ts) | Validates the class, its static identity and the constructed instance's common contract. |
| [`ComponentInstanceFactory`](../../../../../../packages/core/src/component/runtime/component-instance.factory.ts) | Acquires the lifetime, constructs and validates the component, and finalises the scope on failure. |

## Component constructor and options

`ComponentType` describes a class with a static logical identity and a constructor receiving
`ComponentContext<Options>`. The constructor receives the identity, an independent scope and the
supplied options, including `undefined` for a component accepting `void` options. Each component
class defines its public behaviour and implements the `ComponentInstance` contract.

The context's properties have readonly TypeScript types. Options are borrowed for this call.
The author validates and captures configuration before acquiring resources and decides what to copy
or intentionally borrow. The initial empty scope has no external resources or callbacks.

## Construction and failed preparation

Construction is synchronous.

1. Validate the component constructor and its static [identity](../index.md#identity). Lock the static
   identity property and retain the exact frozen object.
2. Create a fresh private lifetime owner and its stable scope view.
3. Invoke the supplied constructor once with the identity, scope and options. The author creates
   per-instance behaviour and registers acquired release obligations on that scope.
4. Validate that the returned instance is extensible and retains the class's own prototype, the
   supplied identity and exact scope disposal operation, and an active lifecycle. Reject any
   own or inherited `then` member.
5. Protect the instance from thenable assimilation with an immutable undefined `then` property,
   seal it, and revalidate the instance contract.
6. On any failure after scope acquisition, finalise that scope and attempt every registered
   release before reporting failure.

Finishing the scope during construction makes creation fail. Cleanup failures cannot reactivate it
or prevent the other required attempts. Core reports construction and cleanup failure without a
promised error class, identity or aggregation shape.

## Public instance

The component is the object returned by the supplied constructor, with its concrete behaviour,
prototype, private state, and inherited methods and accessors intact. Sealing prevents additional
own members and makes own properties non-configurable. Writable data, setters and mutable nested
state remain usable.

The authoring base provides identity, lifecycle and disposal through shared getters on a frozen
base prototype, backed by private identity and scope fields. The disposal operation is the scope's
exact detached operation. Independently authored components, including those from compatible Core
copies, must meet the same identity, lifetime and resource ownership semantics. The component author
retains ownership of its own class and prototype, including their later mutation and any
structural implementation of the common instance members.

## Author responsibilities

A component may retain its scope for terminal checks. Authors define and enforce which custom actions
and reads are permitted after disposal. Authors bind component-specific methods or use arrow functions
where those operations promise detached use. Only the lifetime owner may initiate disposal,
including when a scope view is available to a borrowed collaborator. Allocate per-instance state
and resources in the constructor and document any intentionally shared collaborators. Follow the
[terminal cleanup protocol](../../lifetime/index.md#finalisation-and-ownership).

## Construction trust boundary

Static identity and prototype fields are inspected through own property descriptors without
invoking ordinary accessors. Reflective inspection of proxies can execute caller-controlled
traps. Construction also invokes the supplied constructor and reads the instance's common
contract, which may execute author-defined getters.

Core validates the resulting instance and finalises its scope on construction failure. Effects
outside the scope's registered obligations remain the author's responsibility. This protocol
provides no isolation for untrusted executable code.

## Verification boundary

The [Core quality guide](../../quality.md) records public declaration and packed runtime checks
for this protocol.

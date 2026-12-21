# Component Foundation

Status: **Direct component construction and structural instance contracts implemented**

This feature owns component identity, authoring and instance construction. See the
[Core API](../api/index.md#usage) for authoring a component and the
[component runtime](runtime/index.md) for construction and validation. The
[lifetime feature](../lifetime/index.md) owns scopes and cleanup. The
[production source](../../../../../packages/core/src/component/) owns signatures.

## Contracts

| Contract or type | Responsibility |
| --- | --- |
| `ComponentIdentity` | Logical component type name and optional namespace. |
| `ComponentInstance` | Logical identity and common lifetime of a live component. |
| `ComponentContext` | Identity, scope and creation options supplied to a component constructor. |
| `ComponentType` | Constructor signature accepting a component context, with a static component identity. |

`ComponentBase<Options>` is the reusable authoring base implementing the structural
`ComponentInstance` contract. An author can also supply an independent class satisfying the
construction and lifetime protocols. `Component.create` returns the concrete instance with its
own behaviour.

## Identity

The component class supplies its logical identity as an own static data property containing a
frozen object. `name` and any supplied `namespace` must match `^[a-z0-9]+(?:-[a-z0-9]+)*$` and
must be own data properties. Omit the namespace property for an unnamespaced type. Core rejects
an undefined or inherited namespace, empty strings, invalid separators, whitespace and uppercase.
Core locks the static identity property after validating it, before invoking the constructor.
Every instance retains the same frozen identity object. A namespace provides logical attribution.
Logical identity supplies no global registration.

A component's object reference supplies its instance identity throughout its lifetime and after
finalisation. Two creations from the same class have independent instance references and
lifetimes. The author defines which state and collaborators are specific to each instance or
intentionally shared.

## Identity and lifetime

A component satisfies `ComponentLifetime` and exposes its logical identity alongside its
concrete behaviour. The lifetime describes the active or terminal disposed state. See the
[lifetime contract](../lifetime/index.md#lifetime) for its semantics.

## Cleanup registration

The creation context supplies a scope for the component's release obligations. The
[scope contract](../lifetime/index.md#cleanup-registration) owns registration semantics.

## Finalisation and ownership

Component disposal follows the [lifetime protocol](../lifetime/index.md#finalisation-and-ownership).
Authors define the component-specific operations and reads available after disposal.

## Evidence

[Core quality](../quality.md) owns type, runtime and distribution evidence for these contracts.

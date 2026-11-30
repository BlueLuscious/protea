# Switch

Status: **Portable runtime for retained boolean checked state**

Switch models a two-state choice such as showing help. Its checked value remains available
between requests. The Components root and `@luscious-garden/protea-components/switch` export
the same frozen `Switch` object and the family types `SwitchApi`, `SwitchInstance` and
`SwitchOptionsType`. `SwitchInstance` combines
[ComponentInstance](../../../core/component/index.md) with
[Checkable](../../capabilities/checkable/index.md).

## Construction and ownership

Import `SwitchDefinition` from `@luscious-garden/protea-components/definitions/switch` for
explicit Core construction. It has identity `{ namespace: "protea", name: "switch" }` and is
the same value as `Switch.definition`. `Switch.create(options)` delegates to
`Component.create(SwitchDefinition, options)`. Both routes create a new active instance with its
own lifetime. The caller owns disposal.

`SwitchOptionsType` aliases `CheckableOptionsType`. Choose `control: "internal"` to own an
independent checked value, initially `false` unless `initialChecked` is supplied. Choose
`control: "external"` with a `CheckedStateAuthority` to use a value owned by the application.
Multiple external instances can observe one borrowed authority while keeping their lifetimes and
subscriptions independent. A failed construction releases the attempt's resources without
finalising other models or their borrowed authority.

## Runtime

The [Switch definition](../../../../../../packages/components/src/components/switch/definitions/switch.definition.ts)
contains a typed inline `setup` returning
[ISwitchSurface](../../../../../../packages/components/src/components/switch/contracts/internal/switch-surface.contract.ts).
Setup creates a
[SwitchModel](../../../../../../packages/components/src/components/switch/runtime/switch.model.ts)
on Core's scope. The model creates Checking under the selected authority. The definition
projects a live `isChecked` getter and binds checked-state requests and observations to that
capability. Core assembles the public instance.

## Checked state and collaboration

Read `isChecked`, use `requestChecked(nextChecked)` to express an explicit target, and use
`subscribeCheckedChange(listener)` to observe effective changes. The
[Checking guide](../../capabilities/checkable/index.md#requests-and-observation) owns request
outcomes, ordering, delivery and failure behaviour. A satisfied request produces no notification.

An application can connect [Button](../button/index.md) activation to a shared preference that
Switch observes. The application owns that connection and sends the Button's request directly to
the authority. Button's action acceptance and the preference's effective change are separate
outcomes. Disposing Switch disconnects its own observations and preserves its last observed value.
The source and other consumers retain their lifetimes.

## Host evidence

The model's checked value and operations are portable. A concrete host supplies role, accessible
name, pointer and keyboard interaction, projection of the authoritative value, and release of its
own connections. See the [integration boundaries](../../../../project/integration-boundaries.md)
and the [Components quality guide](../../quality.md#checks) for their respective scopes.
The [web example](../../../../../../examples/web/README.md#try-the-shared-help-preference)
connects a native Switch and a Button to one application-owned help preference.

# Checkbox

Status: **Portable runtime for retained boolean checked state**

Checkbox models a two-state choice such as marking a note as reviewed. Its checked value remains
available between requests. The Components root, `/families` and
`@luscious-garden/protea-components/checkbox` export the same frozen `Checkbox` API and
`CheckboxComponent` class, with the family types `CheckboxApi`, `CheckboxInstance` and
`CheckboxOptionsType`. `CheckboxInstance` combines
[ComponentInstance](../../../core/component/index.md) with
[Checkable](../../capabilities/checking/index.md).

## Construction and ownership

`CheckboxComponent.identity` is `{ namespace: "protea", name: "checkbox" }`.
`Checkbox.create(options)` delegates to `Component.create(CheckboxComponent, options)`. Both paths
create independent instances on Core-owned scopes. The caller owns disposal.

`CheckboxOptionsType` aliases `CheckableOptionsType`. Choose `control: "internal"` to own an
independent checked value, initially `false` unless `initialChecked` is supplied. Choose
`control: "external"` with a `CheckedStateAuthority` to use a value owned by the application.
Multiple external instances can observe one borrowed authority while keeping their lifetimes and
subscriptions independent. A failed construction releases the attempt's resources without
finalising other instances or their borrowed authority.

## Runtime

The [CheckboxComponent](../../../../../../packages/components/src/families/checkbox/primary/runtime/checkbox.component.ts) extends Core's `ComponentBase`.
The component calls `Checking.create` on Core's scope with the selected authority options. It exposes
a live `isChecked` getter and binds the checked-state requests and observations to that capability.

## Checked state and collaboration

Read `isChecked`, use `requestChecked(nextChecked)` to express an explicit target, and use
`subscribeCheckedChange(listener)` to observe effective changes. The
[Checking guide](../../capabilities/checking/index.md#requests-and-observation) owns request
outcomes, ordering, delivery and failure behaviour. A satisfied request produces no notification.

An application can connect [Button](../button/index.md) activation to a shared preference that
Checkbox observes. The application owns that connection and sends the Button's request directly to
the authority. Button's action acceptance and the preference's effective change are separate
outcomes. Disposing Checkbox disconnects its own observations and preserves its last observed value.
The source and other consumers retain their lifetimes.

## Host evidence

The host chooses how to present the checked value. It supplies the role, accessible name, pointer
and keyboard interaction, state projection and connection cleanup. See the
[integration boundaries](../../../../project/integration-boundaries.md) and the
[Components quality guide](../../quality.md#checks) for their respective scopes.

The web example uses one instance for an [independent native checkbox](../../../../../../examples/web/README.md#try-the-independent-checkbox)
and another for a [shared help preference](../../../../../../examples/web/README.md#try-the-shared-help-preference).
The help control presents the same boolean contract as a switch with `role="switch"`. Its instance
borrows the application-owned preference that a Button also changes. The page owns each Checkbox
instance and its disposal.

The [notification topics example](../../../../../../examples/web/README.md#try-the-notification-topics)
connects labelled checkboxes to one [MultipleSelect](../select/multiple/index.md) for group
membership. The host maps each native checked value to a member of the group's committed selection.
Its [group checkbox](../../../../../../examples/web/README.md#try-the-group-checkbox) derives
native indeterminate presentation from that selection and sends one request for the available members.

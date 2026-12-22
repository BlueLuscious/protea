# Button

Status: **Portable Button and ToggleButton runtimes**

The Button family provides Button for a discrete application action and
[ToggleButtonComponent](#toggle-button) for retained pressed state. Each instance has its own lifetime and
observable availability. The discrete Button contract combines
[ComponentInstance](../../../core/component/index.md) and
[Activatable](../../capabilities/activation/index.md). Activation fits the request/acceptance case;
availability remains family-owned because a per-call guard cannot publish disabled changes.
Both classes inherit Core's common lifetime implementation. Production interfaces/types and their generated
declarations own signatures; the runtime implements the behaviour specified here.

For example, an application keeps a Save button disabled while its input is invalid. It later
enables the same instance, observes accepted activations and owns the resulting save operation.
A future representation can read and observe availability without replacing the instance or polling
a guard. Button supplies this availability and complete owned lifetime, rather than another name
for an isolated activation capability.

## Construction and ownership

`@luscious-garden/protea-components/button` exports the frozen `ButtonComponent` and
`ButtonFactory` classes and the family types `ButtonFactoryApi`, `ButtonInstance`, `ButtonOptionsType` and `ButtonDisabledChangeType`. Both
classes and their types are available through `/families/button` and the general family
and root entries. The
[instance contract](../../../../../../packages/components/src/families/button/primary/contracts/button-instance.contract.ts)
owns its family operations.

The class has identity `{ namespace: "protea", name: "button" }`.
`ButtonFactory.create(options?)` delegates to `Component.create(ButtonComponent, options)`.

Both entry points create active instances sharing `ButtonComponent.identity`. Every
call receives an independent scope, disabled state and set of observation registrations. The
caller owns the resulting instance's disposal authority. When present, configuration must be a
non-null, non-array object. Omission or undefined selects the defaults.

`initialDisabled` is the optional boolean configuration, defaulting to false when omitted or
undefined. Capture it once; other supplied values and invalid option shapes fail before exposing
a instance. Mutating the original options does not reconfigure Button, and the caller's object is
neither frozen nor adopted. There is no public scope parameter, capability instance or cleanup
registration method. Borrowing a Button does not transfer its disposal authority.

The options type admits both omission and explicit undefined under the strict compiler's
exact-optional-property rules. Other non-boolean values remain invalid; this does not change the
existing capability option types.

Failed creation exposes no partial instance, invalidates acquired work and finalises only the scope
created for that attempt, attempting all required owned releases. Borrowed collaborators keep
their ownership. Construction performs no application action, initial change notification or host
effect. The [Core construction protocol](../../../core/component/runtime/index.md#construction-and-failed-preparation)
describes cleanup and failure reporting.

## Runtime

[ButtonComponent](../../../../../../packages/components/src/families/button/primary/runtime/button.component.ts)
extends Core's `ComponentBase` and implements
[ButtonInstance](../../../../../../packages/components/src/families/button/primary/contracts/button-instance.contract.ts)
with activation operations and live availability. Core supplies identity, scope and options
during construction.

`ButtonComponent` composes `Activatable` and the family's private
[ButtonAvailability](../../../../../../packages/components/src/families/button/shared/runtime/button-availability.ts)
on the same scope. Availability owns the disabled state and its delivery and cleanup. The
instance delegates availability requests and observations to that collaborator.

## Activation and input

```ts
import { ButtonFactory } from "@luscious-garden/protea-components";

const save = ButtonFactory.create({ initialDisabled: true });
const disconnect = save.subscribeActivation(() => {
  save.setDisabled(true);
});

save.setDisabled(false);
save.activate();
disconnect();
save.dispose();
```

The activation result reports acceptance; the application owns its actual save work and connection.
The observer can disable later requests without undoing acceptance of this one.

`activate` and `subscribeActivation` preserve the existing Activatable meanings, results, rejection
vocabulary and subscription protocol. Internal activation authorisation reads the Button's
disabled state through the existing
capability guard, preserving lifecycle and occupation checks before disabled authorisation.

| Condition | Activation outcome |
| --- | --- |
| Disposed | Rejected with disposed, irrespective of disabled state. |
| Activation already occupied | Rejected with busy, irrespective of disabled state. |
| Active, idle and disabled | Rejected with denied; no acceptance notification. |
| Active, idle and enabled | Accept one activation and notify under the existing protocol. |

Accepted activation is not proof that application work or another component's request succeeded.
Disabling from an activation observer affects later requests without revoking the accepted action.
The instance has no second `click` operation, Clickable capability, `onClick` channel or public
canActivate configuration. Availability has one internal authority controlled by explicit instance
updates; external state-authority protocols require a separate justified design.

HTML's [activation behaviour](https://html.spec.whatwg.org/multipage/interaction.html#activation-behavior-of-elements)
also routes non-pointer activation through click. A future host maps its supported inputs to the
instance's activation request while avoiding duplicate activation paths. Browser input does not
become part of the portable activation contract.

## Availability and changes

The readonly `isDisabled` reading exposes the current application-set policy. It remains readable
with its last committed value after finalisation. Enabled does not imply a live or idle instance,
focusability, current authorisation of unrelated business work, or completion of an earlier action.
Disabled is distinct from transient capability occupation, pressed state and persistent selection.

`setDisabled` is a synchronous write to that authority, taking a boolean and returning no value.
It does not ask a second owner for permission. A successful changed write commits before delivery;
an unchanged idle write returns normally without notification. Invalid values and terminal writes
throw before mutation. Any reentrant setter call during disabled-change delivery also throws
before mutation, including an equal-value write; it creates no queue or nested transition.

`subscribeDisabledChange` observes effective changes without replay. Each notification is a frozen
ButtonDisabledChangeType snapshot with readonly previous/current booleans in opposite directions:
false to true or true to false. This family-owned meaning does not reuse OpenableChangeType merely
because its fields have the same shape. Repeated values, initialisation and disposal produce no
disabled-change event.

Registrations are independent, including duplicate callbacks. Delivery is synchronous and ordered:
additions wait for the next delivery, removal before a turn cancels it, and an executing callback
may finish. The returned CapabilityUnsubscribeType operation releases only that registration and
remains idempotent after finalisation. Invalid listeners or terminal registration throw without
retaining a registration. Callbacks are borrowed; returned promises are not awaited.

One callback failure does not cancel remaining eligible callbacks. Attempt them before reporting
an opaque failure; preserve the committed state without rollback or automatic retry. Disposal
cancels remaining deliveries, including along that error path. Availability delivery and activation
have separate occupation: enabling may allow an activation from its observer if activation is idle;
an activation observer may change availability if disabled-change delivery is not occupied.

## Finalisation and connections

Button follows the existing component finalisation protocol: its scope becomes terminal before
owned releases, every required synchronous release is attempted and repeated/reentrant disposal
does not retry work. No finalisation callback can revive activation or pending availability
delivery merely because physical cleanup has not yet run or fails.

After disposal, lifecycle and the final disabled reading remain available. Activation returns
rejected/disposed; state writes and new subscriptions throw without mutation or registration.
Disposal invents no activation or disabled transition and does not force isDisabled to true.
Existing release handles remain valid. No scope or internal capability escapes through Button.

An application connecting Button activation to another instance owns that connection and its release.
Each participant keeps its own lifetime. The [Modal collaboration](../modal/index.md#collaboration-and-finalisation)
guide shows how the application connects the instances, handles each outcome and releases the
connection.

## Host responsibilities and verification

| Owner | Responsibility |
| --- | --- |
| Button instance | Owned lifetime, disabled authority/changes and accepted or rejected logical activation. |
| Application | Availability inputs, action effects, business results and connections between borrowed instances. |
| Future host | Accessible naming/role, supported input, focus, disabled representation, default browser actions and mounting/teardown. |

The [APG Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/) informs future keyboard,
naming and interaction work. Native submit/reset behaviour, DOM events and their cancellation,
tab order, gestures, rendering, icons and motion are not supplied by this instance.

## Implementation and evidence

The packed type consumer checks construction through both entries, readonly availability and
identity, activation results, opposite-direction snapshots and private scope and implementation
boundaries.

The [public runtime suite](../../../../../../tests/runtime/button.test.mjs) exercises fresh packed
Button instances: independent lifetimes/state, captured and invalid configuration, activation
precedence, repeated writes, frozen opposite-direction snapshots, subscription mutation,
cross-operation reentrancy, callback failures and terminal behaviour. A throwing configuration
getter exercises failure during construction while preserving existing instances.

The [Components quality guide](../../quality.md) owns the packed runtime and declaration checks.
Accessible interaction, browser input and rendering require evidence at a host boundary.

## Toggle Button

ToggleButton models a control with a retained boolean pressed state. For a favourites filter,
the application can use `isPressed` to decide which notes to show. The host owns the control's
label, input handling and representation of pressed and disabled state.

### Toggle construction

Import `ToggleButtonFactory` and `ToggleButtonComponent` from `@luscious-garden/protea-components/button/toggle`.
The class has identity `{ namespace: "protea", name: "toggle-button" }`.
Both `ToggleButtonFactory.create(options?)` and `Component.create(ToggleButtonComponent, options)`
allocate independent scopes, state and registrations. The caller owns disposal.

```ts
import { Component } from "@luscious-garden/protea-core";
import { ToggleButtonComponent, ToggleButtonFactory } from "@luscious-garden/protea-components/button/toggle";

const favourites = ToggleButtonFactory.create();
const other = Component.create(ToggleButtonComponent, undefined);

favourites.toggle();
favourites.isPressed; // true
other.isPressed; // false
favourites.dispose();
other.dispose();
```

Omit options or pass `undefined` to start enabled and unpressed. Supplied options must be a
non-null, non-array object. Omitted or `undefined` `initialPressed` and `initialDisabled` each
default to `false`. Other supplied values must be booleans. Invalid option shapes or values throw
`TypeError`. Creation reads each option once and emits no initial change.

[ToggleButtonComponent](../../../../../../packages/components/src/families/button/toggle/runtime/toggle-button.component.ts)
owns the pressed value on Core's scope and uses the same private availability runtime as Button.
Its getters and operations implement
[ToggleButtonInstance](../../../../../../packages/components/src/families/button/toggle/contracts/toggle-button-instance.contract.ts),
which combines the behaviour with Core's common members.

### Toggle requests and finalisation

`toggle()` checks these conditions in order:

| Condition | `ToggleButtonResultType` |
| --- | --- |
| The instance is disposed. | `rejected` with `disposed`. |
| A toggle request or its pressed delivery is in progress. | `rejected` with `busy`. |
| The instance is active, idle and disabled. | `rejected` with `denied`. |
| The instance is active, idle and enabled. | Invert `isPressed`, deliver the change and return `changed`. |

`subscribePressedChange` delivers a frozen `ToggleButtonPressedChangeType` with opposite
`previous` and `current` booleans after the new value commits. Each registration follows the
[shared synchronous delivery rules](../../capabilities/index.md#subscriptions-and-synchronous-delivery).
Observer failure propagates after all remaining eligible observers have run. The new value
remains committed. If an observer disposes the instance, pending callbacks are cancelled and the
result is still `changed` on normal completion.

`isDisabled`, `setDisabled` and `subscribeDisabledChange` follow the
[Button availability rules](#availability-and-changes). A pressed observer may change idle
availability. A nested toggle during pressed delivery is `busy` while the instance is active,
including after the observer disables it. An availability observer can toggle an idle instance
according to the new disabled value. Changes to availability preserve the pressed value.

After finalisation, both readings retain their last values. Toggle requests return `disposed` as
their rejection reason, new subscriptions and availability writes throw, and existing releases
remain idempotent. Finalisation emits no synthetic transition.

The [native favourites filter](../../../../../../examples/web/README.md#try-the-favourites-filter)
demonstrates pointer and keyboard input, pressed-state projection and availability.

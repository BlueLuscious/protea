# Select

Status: **Portable single selection with an application-owned authority**

Select projects one selected string value from a fixed, ordered set of options. The
application owns the selection and its policy. A host uses the option values for identity and
supplies labels and presentation.
The [native theme example](../../../../../../examples/web/README.md#try-theme-selection) supplies
an application-owned authority and connects Select to a labelled native chooser.
The [grouped channel example](../../../../../../examples/web/README.md#try-grouped-channel-selection)
uses native option group labels and captures their effective availability in the catalogue.
For a component-owned set of zero or more values, use the [MultipleSelect variant](multiple/index.md).

## Construction and ownership

Import `Select`, `SelectComponent` and their public family types from
`@luscious-garden/protea-components/select` or the Components root. The class has identity
`{ namespace: "protea", name: "select" }`. Both `Select.create(config)` and
`Component.create(SelectComponent, config)` create an independent instance with its own Core lifetime.
The caller owns disposal. The [exports guide](../../exports.md#family-entries) lists the exact exports.

`SelectOptionsType` requires ordered `options` and a borrowed `SelectionAuthority`. Select captures
the option catalogue before reading `authority`.

The authority supplies the initial `selectedValue`, which must belong to the captured options.
It may be a disabled option. Each instance keeps its own observations and lifetime, including
when instances borrow the same authority.

## Option catalogue

Both Select members use a fixed catalogue of `SelectOption` records. Each option has a unique,
non-empty string `value` and an optional boolean `disabled`. Identity uses the exact string.
Construction captures the records yielded by the options array in iteration order. An empty
array, an empty capture, duplicate values and malformed records throw `TypeError`. The shared
catalogue freezes the copied array and records and indexes them for lookup. Each instance exposes
the captured list as readonly `options`.
[SelectCatalogue](../../../../../../packages/components/src/families/select/shared/runtime/select-catalogue.ts)

## Runtime

The [SelectComponent](../../../../../../packages/components/src/families/select/primary/runtime/select.component.ts) extends Core's `ComponentBase`.
The component implements [SelectInstance](../../../../../../packages/components/src/families/select/primary/contracts/select-instance.contract.ts)
by delegating to its private
[SelectState](../../../../../../packages/components/src/families/select/primary/runtime/internal/select-state.ts).
That state uses the shared option capture, connects to the borrowed authority on Core's scope
and coordinates requests and observations.

## Selection authority

The authority provides a readonly `selectedValue`, synchronous
`requestSelection(nextValue)` returning a boolean, and
`subscribeSelectionChange(listener)` returning a release. It commits an accepted change
and synchronously reports the transition. The source refuses reentrant writes. A refusal
leaves the effective value unchanged and produces no notification.
Direct application changes follow the same membership and observation rules. Select observes
them without delegating a request back. The application may select a disabled option directly.

Setup reads the authority, subscribes and reads again to capture changes during registration.
Select checks authority values, effective transitions and synchronous request results. An
accepted request must reach the requested value and deliver one matching transition during
the call. A non-boolean outcome, a change during a refusal or acceptance without the matching
transition raises a protocol error. Valid changes already committed by the authority stay effective.

## Requests and observation

Read `selectedValue` for the effective selection and call `requestSelection(nextValue)`
with an explicit target. `selectResultStatuses` supplies the vocabulary for
`SelectResultStatusType` and `SelectResultType`.

| Condition | Result |
| --- | --- |
| The instance is disposed or already processing a request or delivery. | Return `rejected` with reason `disposed` or `busy` before validating the target. |
| The target is malformed or a string outside the option set. | Throw `TypeError` for a malformed target or `RangeError` for an unknown string. |
| The target is the current value, including a disabled current option. | Return `unchanged` without delegation or notification. |
| A differing target is disabled or the authority refuses it without a change while the instance remains active. | Return `rejected` with reason `denied`. |
| The authority accepts and delivers the requested change. | Return `changed` after the synchronous transition. |

`subscribeSelectionChange(listener)` observes effective changes in registration order. Each
`SelectChangeType` snapshot is frozen and contains distinct `previous` and `current` values.
The new value is readable during delivery. Subscriptions start with the next change. Callback
failures preserve committed selection and are reported after the remaining eligible callbacks
are attempted. The
[shared delivery rules](../../capabilities/index.md#subscriptions-and-synchronous-delivery)
describe registration mutation and release during delivery.

## Finalisation

An unsuccessful setup releases the connections acquired by that attempt. Disposal invalidates
work before releasing the authority subscription. The instance retains its last valid selection and
captured options for reading after finalisation. Previously returned releases stay idempotent.
If disposal occurs during delegation, a single matching transition received before disposal
retains its `changed` result when the authority accepts it. An accepted request still awaiting
its transition returns with reason `disposed`. A refusal without an observed change also returns
`disposed` after finalisation. A refusal after a reported change or a change in the retained
selection raises a protocol error even after disposal.
The authority retains its application owner and lifetime.

The [Select runtime suite](../../../../../../tests/runtime/select.test.mjs) exercises the instance
against packed public artefacts. [Components quality](../../quality.md) owns the distribution and
type checks.

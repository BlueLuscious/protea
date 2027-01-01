# Components Shared Contracts and Runtime

Status: **Implemented in Components**

The shared feature owns creation signatures for family members, result-status composition,
rejection and observation-release contracts, input-shape validation and synchronous listener
delivery across Components families and capabilities. Each operation retains its request rules,
result payloads and applicable rejection reasons.

## Component creation signatures

[ComponentFactoryApi](../../../../../packages/components/src/shared/contracts/component-factory-api.contract.ts)
expresses the common readonly `create` operation through a structural instance type and a tuple
of creation parameters. For example, `ButtonApi` uses `ButtonInstance` and
`[options?: ButtonOptionsType]`, while `AccordionApi` requires `[options: AccordionOptionsType]`.
`InputApi` specialises the creation signature to retain the value domain selected at each call.
The member APIs retain concrete return types through their own inferred implementation signatures.

The shared contract is available through `/families` and the Components root. It adds no runtime
construction responsibility. Follow the [family construction convention](../families/index.md#family-construction-convention)
for the member API and Core delegation roles.

## Operation result statuses

The private [operationResultStatuses](../../../../../packages/components/src/shared/constants/operation-result-statuses.constant.ts)
vocabulary supplies immutable literals for these shared meanings.

| Status | Meaning |
| --- | --- |
| `changed` | The operation accepted an effective transition under its own rules. |
| `unchanged` | The requested state or reading is already effective and needs no new transition. |
| `rejected` | An expected condition refused the operation, with a reason from its own contract. |

Opening, ExclusiveOpening, Checking, Inputting, Progress, RadioGroup, Select and Tabs select all three entries
in feature-specific frozen objects and derive their status types from those objects. Re-exports of
the same feature retain object identity. Meter, MultipleOpening, Multiple Accordion, ToggleButton,
TextInput and the numeric Input members use shared transition-result types directly in their result
contracts. Activation selects `rejected` and owns `activated` for acceptance of a discrete action.
The shared meanings imply neither application-task completion nor rollback.
An observer failure can follow commitment and is thrown separately from normal results.
Feature result types keep each status as a separate discriminant branch and require a reason
only on rejection. Progress, Meter, ExclusiveOpening, MultipleOpening, Multiple Accordion, TextInput
and the numeric Input members admit `disposed` and `busy` as reasons.
Activation, Opening, Checking, Inputting, RadioGroup, Select, Tabs and ToggleButton also admit `denied`.
The [temporal Input members](../families/input/temporal.md),
[ColourInput](../families/input/colour/index.md) and [FileInput](../families/input/file/index.md)
use the same refusal reasons as Inputting.

## Rejection reasons

The immutable [capabilityRejectionReasons](../../../../../packages/components/src/shared/constants/capability-rejection-reasons.constant.ts)
vocabulary supplies [CapabilityRejectionReasonType](../../../../../packages/components/src/shared/types/capability-rejection-reason.type.ts).
Families and capabilities use the reasons applicable to their operations.

| Reason | Meaning |
| --- | --- |
| `disposed` | The captured owner has ended its logical lifetime. |
| `busy` | The owner is already processing a request or report or delivering a notification. |
| `denied` | The applicable policy refused the request, such as an activation guard, an external authority or a disabled choice. |

These are expected rejection reasons. Each operation owns validation and refusal precedence.
The [capability composition guide](../capabilities/index.md#results-and-named-vocabularies)
describes those capabilities' request order and unexpected failures.

## Observation release

[CapabilityUnsubscribeType](../../../../../packages/components/src/shared/types/capability-unsubscribe.type.ts)
releases one subscription. Repeated calls are harmless, including after finalisation. The caller
owns the release obligation. The source retains its own lifetime, and other registrations,
including repeat registrations of the same listener, remain independent.
The shared contracts and rejection vocabulary remain available from the
[capability aggregate and Components root](../exports.md#capability-entries).
`operationResultStatuses` remains private to the package.

## Runtime

Each owner chooses its payload, eligibility and when to deliver or clear registrations.

| Class | Responsibility | Relations |
| --- | --- | --- |
| [`OptionsValidator`](../../../../../packages/components/src/shared/runtime/options.validator.ts) | Validates option object shapes for owning runtimes. | Individual families and capabilities retain their domain-specific checks and errors. |
| [`ObservationListeners`](../../../../../packages/components/src/shared/runtime/observation-listeners.ts) | Registers independent listeners, attempts each eligible callback in delivery order and clears registrations on request. | Used by [Openable](../capabilities/opening/index.md), [Activatable](../capabilities/activation/index.md), [Checkable](../capabilities/checking/index.md), [ExclusiveOpenableGroup](../capabilities/opening/exclusive/index.md), [Progressible](../capabilities/progress/index.md), [DiscoverableProgress](../capabilities/progress/discoverable/index.md), [Meter](../capabilities/meter/index.md), [Inputtable](../capabilities/inputting/index.md), [MultipleOpenableGroup](../capabilities/opening/multiple/index.md), [Button availability](../families/button/index.md#availability-and-changes), [ToggleButton](../families/button/index.md#toggle-requests-and-finalisation), [RadioGroup](../families/radio-group/index.md), [Select](../families/select/index.md), [Tabs](../families/tabs/index.md) and the [Input runtime](../families/input/index.md#runtime). |

Subscribing while active records one registration for future deliveries. The helper neither invokes
the listener immediately nor merges repeated subscriptions to the same function. An inactive owner
rejects new registrations.

Each delivery takes a snapshot in registration order. Registrations added during a delivery wait
for the next one. Removal before a callback's turn skips that callback. The helper checks whether
the owner remains active before each turn, so finalisation cancels pending work while letting an
already running callback finish.

A thrown callback does not cancel other callbacks still eligible for that delivery. The helper
attempts those callbacks before reporting failure. The owning feature determines what that failure
means for its state and public request. The helper remains private to Components.

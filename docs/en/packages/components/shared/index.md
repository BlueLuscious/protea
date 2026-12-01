# Components Shared Contracts and Runtime

Status: **Implemented in Components**

The shared feature owns result-status composition, rejection and observation-release contracts,
and synchronous listener delivery across Components families and capabilities. Each operation
retains its state, request rules, result payloads and applicable rejection reasons.

## Operation result statuses

The private [operationResultStatuses](../../../../../packages/components/src/shared/constants/operation-result-statuses.constant.ts)
vocabulary supplies immutable literals for these shared meanings.

| Status | Meaning |
| --- | --- |
| `changed` | The operation accepted an effective transition under its own rules. |
| `unchanged` | The requested state or reading is already effective and needs no new transition. |
| `rejected` | An expected condition refused the operation, with a reason from its own contract. |

Each feature explicitly selects entries into its own named frozen object and derives its status
type from that object. The public objects remain distinct, while re-exports of the same feature
retain the same identity. Selecting entries does not add other entries from the shared vocabulary.
A feature can omit a shared entry, add a local status or own a separate vocabulary through an
intentional change to its result contract.

Opening, ExclusiveOpening, Checking, Progress, Select and Tabs select all three entries.
Activation selects `rejected` and owns `activated` for acceptance of a discrete action.
The shared meanings imply neither application-task completion nor rollback.
An observer failure can follow commitment and is thrown separately from normal results.
Feature result types keep each status as a separate discriminant branch and require a reason
only on rejection. Progress and ExclusiveOpening admit only `disposed` and `busy` as reasons.
Activation, Opening, Checking, Select and Tabs also admit `denied`.

## Rejection reasons

The immutable [capabilityRejectionReasons](../../../../../packages/components/src/shared/constants/capability-rejection-reasons.constant.ts)
vocabulary supplies [CapabilityRejectionReasonType](../../../../../packages/components/src/shared/types/capability-rejection-reason.type.ts).
Families and capabilities use the reasons applicable to their operations.

| Reason | Meaning |
| --- | --- |
| `disposed` | The captured owner has ended its logical lifetime. |
| `busy` | The owner is already processing a request or report or delivering a notification. |
| `denied` | The applicable policy refused the request, such as an activation guard, an external authority or a disabled target in Select or Tabs. |

These are expected rejection reasons. Each operation owns validation and refusal precedence.
The [capability composition guide](../capabilities/index.md#results-and-named-vocabularies)
describes those capabilities' request order and unexpected failures.

## Observation release

[CapabilityUnsubscribeType](../../../../../packages/components/src/shared/types/capability-unsubscribe.type.ts)
releases one subscription. Repeated calls are harmless, including after finalisation. The caller
owns the release obligation. The source retains its own lifetime, and other registrations,
including repeat registrations of the same listener, remain independent.
The shared contracts and rejection vocabulary remain available from the
[capability aggregate and Components root](../api/index.md#capability-entries).
`operationResultStatuses` remains private to the package.

## Runtime

Each owner chooses its payload, eligibility and when to deliver or clear registrations.

| Class | Responsibility | Relations |
| --- | --- | --- |
| `ObservationListeners` | Registers independent listeners, attempts each eligible callback in delivery order and clears registrations on request. | Used by [Openable](../capabilities/opening/openable/index.md), [Activatable](../capabilities/activatable/index.md), [Checkable](../capabilities/checkable/index.md), [ExclusiveOpenableGroup](../capabilities/opening/exclusive-openable-group/index.md), [Progressible](../capabilities/progressible/index.md), [multiple Accordion](../families/accordion/index.md#multiple-requests-and-finalisation), [Button availability](../families/button/index.md), [Select](../families/select/index.md) and [Tabs](../families/tabs/index.md). |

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

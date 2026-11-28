# Shared Capability Contracts

Status: **Implemented in Components**

This feature owns the public contracts common to [Openable](../openable/index.md),
[Activatable](../activatable/index.md), [Checkable](../checkable/index.md),
[Progressible](../progressible/index.md) and
[ExclusiveOpenableGroup](../exclusive-openable-group/index.md). Each capability
owns its state, operation results and rules for accepting a request or report.
The shared contracts and vocabulary are available from the
[capability aggregate and Components root](../../api/index.md#capability-entries).

## Rejection reasons

The immutable `capabilityRejectionReasons` vocabulary supplies `CapabilityRejectionReasonType`.

| Reason | Meaning |
| --- | --- |
| `disposed` | The captured owner has ended its logical lifetime. |
| `busy` | This capability is already processing a request or delivering a notification. |
| `denied` | The relevant external authority or activation guard refused authorisation. |

These are expected rejection reasons. The [capability composition guide](../index.md#results-and-named-vocabularies)
describes request precedence and the effect of unexpected failures.

## Observation release

`CapabilityUnsubscribeType` releases one subscription. Repeated calls are harmless, including
after finalisation. The caller owns the release obligation. The source retains its own lifetime,
and other registrations, including repeat registrations of the same listener, remain independent.
The [shared observation runtime](../../shared/index.md#runtime) owns in-package delivery behaviour.

## Private capability lifetime

[CapabilityLifetime](../../../../../../packages/components/src/capabilities/shared/runtime/capability-lifetime.ts)
serves the five capability runtimes above. It checks the borrowed scope's active lifecycle and
callable cleanup registration before capability options are read. While locally valid, it reads
the scope's current lifecycle to determine whether that attempt may still work.

Each capability invalidates its local attempt once before releasing owned resources. That
transition remains available after Core marks the scope terminal. Cleanup registration,
failed-setup recovery and resource release stay with each capability. Core owns scope disposal
and execution of registered cleanup. The helper retains only the borrowed scope and local
validity, while `ObservationListeners` continues to own delivery.

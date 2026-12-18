# Shared Capability Runtime

Status: **Implemented in Components**

This feature owns the private lifetime mechanism common to [Openable](../opening/index.md),
[Activatable](../activation/index.md), [Checkable](../checking/index.md),
[Progressible](../progress/index.md), [Inputtable](../inputting/index.md) and
[ExclusiveOpenableGroup](../exclusive-opening/index.md). Each capability
owns its state, operation results and rules for accepting a request or report. The
[Components shared guide](../../shared/index.md) owns the result-status composition,
rejection vocabulary, observation-release contracts and in-package observation delivery
used across families and capabilities.

## Private capability lifetime

[CapabilityLifetime](../../../../../../packages/components/src/capabilities/shared/runtime/capability-lifetime.ts)
serves the capability runtimes above. It checks the borrowed scope's active lifecycle and
callable cleanup registration before capability options are read. While locally valid, it reads
the scope's current lifecycle to determine whether that attempt may still work.

Each capability invalidates its local attempt once before releasing owned resources. That
transition remains available after Core marks the scope terminal. Cleanup registration,
failed-setup recovery and resource release stay with each capability. Core owns scope disposal
and execution of registered cleanup. The helper retains only the borrowed scope and local
validity, while `ObservationListeners` continues to own delivery.

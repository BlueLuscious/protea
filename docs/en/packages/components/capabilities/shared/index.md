# Shared Capability Contracts and Runtime

Status: **Implemented in Components**

This feature owns the common creation contract and private lifetime mechanism for [Openable](../opening/index.md),
[Activatable](../activation/index.md), [Checkable](../checking/index.md),
[Progressible](../progress/index.md), [DiscoverableProgress](../progress/discoverable/index.md),
[Meter](../meter/index.md), [Inputtable](../inputting/index.md),
[ExclusiveOpenableGroup](../opening/exclusive/index.md) and
[MultipleOpenableGroup](../opening/multiple/index.md). Each capability
owns its state, operation results and rules for accepting a request or report. The
[Components shared guide](../../shared/index.md) owns the result-status composition,
rejection vocabulary, observation-release contracts and in-package observation delivery
used across families and capabilities.

## Capability creation signatures

[CapabilityFactoryApi](../../../../../../packages/components/src/capabilities/shared/contracts/capability-factory-api.contract.ts)
describes a readonly `create` operation that receives a borrowed `ComponentScope` first and
returns the capability. Its options tuple preserves whether the second argument is optional.
`ActivationApi` allows `[options?: ActivatableOptionsType]`, while `CheckingApi` requires
`[options: CheckableOptionsType]`. `InputtingApi` specialises `create` so the returned
`Inputtable<Value>` uses the value domain selected by the options of each call.

The [capability aggregate and Components root](../../exports.md#capability-entries) expose
`CapabilityFactoryApi` as a type. Each capability entry owns its runtime creation and validation.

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

## Boolean state

[BooleanState](../../../../../../packages/components/src/capabilities/shared/runtime/boolean-state.ts)
supplies the common boolean authority mechanism for [Opening](../opening/index.md) and
[Checking](../checking/index.md). The helper owns local boolean storage or the observed
projection of a borrowed synchronous authority, occupation, observation and acquired
source cleanup. Each public capability supplies its own policy for source access and request
diagnostics and retains its domain contract and public result vocabulary.

The helper keeps one authority connection per creation. Captured options and initial state,
observed changes during a request, source refusal, scope eligibility and terminal projection
follow the individual capability's documented rules.

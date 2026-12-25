# MultipleSelect

Status: **Portable runtime for component-owned multiple selection**

MultipleSelect owns zero or more selected values over a fixed option catalogue. A request proposes
the entire selection. An accepted replacement reaches observers as one final transition. The host
supplies labels, grouping and interaction. The application decides how to use the selected values.

## Construction and ownership

Import `MultipleSelect` and `MultipleSelectComponent` from
`@luscious-garden/protea-components/select/multiple`. The class identity is
`{ namespace: "protea", name: "multiple-select" }`. Both `MultipleSelect.create(options)`
and `Component.create(MultipleSelectComponent, options)` create independent instances with
their own state and Core lifetime. The caller owns disposal. The family, general family and
root entries expose the same frozen API and component class.
[Components exports](../../../exports.md#family-entries)

```ts
import { MultipleSelect, type MultipleSelectChangeType } from "@luscious-garden/protea-components/select/multiple";

const topics = MultipleSelect.create({
  options: [{ value: "design" }, { value: "testing" }, { value: "archived", disabled: true }],
  initialSelectedValues: ["design"],
});

const changes: MultipleSelectChangeType[] = [];
const release = topics.subscribeSelectionChange((change) => {
  changes.push(change);
});

topics.requestSelection(["testing", "design"]);
topics.selectedValues; // ["design", "testing"]
topics.requestSelection([]);
release();
topics.dispose();
```

`MultipleSelectOptionsType` requires a non-empty option catalogue. Omit `initialSelectedValues` to
start with an empty selection. A supplied array uses distinct values from the catalogue and may
include disabled members. Malformed arrays and duplicate values throw `TypeError`, including an
explicit `initialSelectedValues: undefined`. An unknown value throws `RangeError`. The instance
captures the selection as a frozen array in catalogue order. Initialisation sets the selection
without publishing a change. [Option catalogue](../index.md#option-catalogue)

## Requests and observations

Read `options` for the captured catalogue and `selectedValues` for the effective selection. Call
`requestSelection(nextValues)` with the full proposed set. `multipleSelectResultStatuses`
supplies the vocabulary for `MultipleSelectResultStatusType` and `MultipleSelectResultType`.

| Condition | Outcome |
| --- | --- |
| The instance is disposed or already processing a request or delivery. | Return `rejected` with `disposed` or `busy` before validating the target. |
| The target is malformed or contains duplicate or unknown values. | Throw `TypeError` for malformed data or duplicates and `RangeError` for an unknown value. |
| The target has the same members as the current selection, in any order. | Return `unchanged` without notification. |
| The target adds a disabled member. | Return `rejected` with `denied` and preserve the entire current selection. |
| The target is different and adds no disabled members. | Commit one new snapshot and deliver one change. Return `changed` if delivery completes normally. |

A target may retain or remove previously selected disabled members. An empty target clears the
selection. If the instance is disposed while reading a valid target, the request returns
`rejected` with `disposed` before commitment. Observers see the committed snapshot in catalogue order.

`subscribeSelectionChange(listener)` observes future changes in registration order and returns
an idempotent release. A `MultipleSelectChangeType` has frozen `previous` and `current` arrays
inside a frozen change record. The new selection is readable during synchronous delivery.
Callback failures preserve the commit and are reported after eligible callbacks run. Disposal
during delivery stops remaining callbacks. An already committed request returns `changed` if
delivery completes normally. [Shared observation rules](../../../shared/index.md#runtime)

## Finalisation and host ownership

Disposal clears the observation registrations and keeps the captured options and last committed
selection readable without publishing a change. Later requests return `rejected` with `disposed`
and new subscriptions throw. Previously returned releases stay idempotent.

A host associates each control option with one logical value across the entire catalogue. An
option's effective disabledness can come from the host's option or its group. Supply that
availability when constructing the model. Group labels and membership belong to the host.
An adapter owns the connections it acquires and leaves a borrowed instance's lifetime with its owner.
[Integration boundaries](../../../../../project/integration-boundaries.md#models-applications-and-hosts)

The [grouped channel example](../../../../../../../examples/web/README.md#try-grouped-channel-selection)
connects MultipleSelect to a native control and reconciles the full selected set on each change.
The [notification topics example](../../../../../../../examples/web/README.md#try-the-notification-topics)
projects the same membership contract through a native fieldset. Each checkbox requests one
member change. The group action replaces the entire selection.
The [group checkbox](../../../../../../../examples/web/README.md#try-the-group-checkbox) derives
its mixed presentation from the selected enabled members and preserves disabled membership in
its select and clear requests.

The runtime suite exercises atomic replacement, disabled membership, validation, observation and
cleanup through packed public artefacts.
[MultipleSelect runtime](../../../../../../../tests/runtime/multiple-select.test.mjs)

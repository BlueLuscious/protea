# ExclusiveOpening

Status: **Exclusive opening over fixed member keys**

`ExclusiveOpening.create(scope, options)` returns an `ExclusiveOpenableGroup` with readonly
`memberKeys` and `openKey`, `requestOpen(key, open)` and `subscribeOpenChange(listener)`.
Import the frozen creation API and its types from
`@luscious-garden/protea-components/capabilities/opening/exclusive`, the capability aggregate
or the Components root. The [API guide](../../../exports.md#capability-entries) lists the exports.

The capability owns one open member key or `null` when all members are closed. Opening a
different member replaces that key in one commitment. It can be used directly or composed by
the [exclusive Accordion component](../../../families/accordion/index.md#construction-and-ownership).
The caller owns the active
[ComponentScope](../../../../core/lifetime/index.md#contracts) supplied at creation.

## Construction and membership

`ExclusiveOpenableGroupOptionsType` takes a `memberKeys` array. Creation captures at least one
key from the array's iterator, requires distinct non-empty strings and freezes the captured
keys in iteration order. Case and spacing are preserved. The caller retains its input and
later mutations do not reconfigure the group.

Omit `initialOpenKey` to start with `openKey === null`. A supplied initial key must be a
non-empty member string. Explicit `undefined` or `null`, malformed inputs and duplicate keys
raise `TypeError`. A well-formed unknown initial key raises `RangeError`. Initialisation
establishes the reading before exposure without a notification.

```ts
import { Scope } from "@luscious-garden/protea-core";
import { ExclusiveOpening } from "@luscious-garden/protea-components/capabilities/opening/exclusive";

const scope = Scope.create();
try {
  const group = ExclusiveOpening.create(scope, { memberKeys: ["usage", "storage"] });
  group.requestOpen("usage", true);
  group.requestOpen("storage", true);
} finally {
  scope.dispose();
}
```

## Requests and observation

`ExclusiveOpenableGroupResultType` uses the immutable
`exclusiveOpenableGroupResultStatuses` vocabulary and its derived
`ExclusiveOpenableGroupResultStatusType`. Rejections use only `disposed` or `busy` from the
[shared reasons](../../../shared/index.md#rejection-reasons).

| Condition in evaluation order | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed` before input validation. |
| A request or change delivery occupies the group. | `rejected` with `busy`, including a repeated target. |
| The key is not a non-empty string. | `TypeError`, preserving the open key. |
| A well-formed key is not a captured member. | `RangeError`, including for close requests. |
| The target is not boolean. | `TypeError`, preserving the open key. |
| An open member is asked to open, or a closed member is asked to close. | `unchanged`, without notification. |
| A closed member is asked to open. | Commit its key, replacing any open member, then deliver one change and return `changed`. |
| The open member is asked to close. | Commit `null`, deliver one change and return `changed`. |

A close request for A cannot close a currently open B. Each effective request commits before
synchronous notification, so observers of A-to-B read B without an intermediate empty group.
`ExclusiveOpenableGroupChangeType` is a frozen snapshot with `previous` and `current`, each a
member key or `null`. Subscriptions observe future changes without replay and return independent,
idempotent releases. The [shared delivery rules](../../index.md#subscriptions-and-synchronous-delivery)
govern ordered callbacks, registration changes and errors. Failures preserve the committed key.

## Lifetime and composition

Groups sharing a scope have independent state and registrations. Scope finalisation stops
requests and delivery, retires registrations and preserves the last open key and captured
membership. It emits no synthetic close. New subscriptions fail and existing releases remain
idempotent. Disposal during delivery cancels pending callbacks, while a committed request
returns `changed` if delivery finishes without an error. Failed creation follows the
[shared setup guarantees](../../index.md#failed-setup) and preserves the borrowed scope.

The exclusive Accordion instance supplies its Core-created scope to this capability. The group retains
the only effective open key. Applications provide content and request a member state, while
the host associates controls with panels and projects the committed reading. The
[integration boundaries](../../../../../project/integration-boundaries.md) own those host duties,
and [quality](../../../quality.md#checks) maps the package checks.

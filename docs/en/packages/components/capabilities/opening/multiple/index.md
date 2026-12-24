# MultipleOpening

Status: **Independent opening over fixed member keys**

`MultipleOpening.create(scope, options)` returns a `MultipleOpenableGroup` with readonly
`memberKeys` and `openKeys`, `requestOpen(key, open)` and `subscribeOpenChange(listener)`.
Import the frozen creation API and its types from
`@luscious-garden/protea-components/capabilities/opening/multiple`, the capability aggregate
or the Components root. The [API guide](../../../exports.md#capability-entries) lists the exports.

The capability owns which of its fixed members are open. Any combination may be open at once.
It supports independent group composition and the
[multiple Accordion component](../../../families/accordion/index.md#multiple-construction).
The caller owns the active [ComponentScope](../../../../core/lifetime/index.md#contracts)
supplied at creation.

## Construction and membership

`MultipleOpenableGroupOptionsType` requires an options object and a non-empty array of distinct
non-empty strings in `memberKeys`. Omit `initialOpenKeys` or provide an empty array to start
closed. A supplied list contains distinct keys from `memberKeys`.

Invalid option or array shapes, sparse arrays, malformed keys, duplicate keys and an explicitly
supplied `undefined` or `null` initial list throw `TypeError`. A well-formed initial key outside
the captured list throws `RangeError` after list validation. The captured member and open-key
arrays are frozen. Case and spacing are preserved. Open keys always appear in captured member
order. The caller retains its input arrays, and later mutations do not reconfigure the group.
Initialisation establishes the reading without a change notification.

```ts
import { Scope } from "@luscious-garden/protea-core";
import { MultipleOpening } from "@luscious-garden/protea-components/capabilities/opening/multiple";

const scope = Scope.create();

try {
  const group = MultipleOpening.create(scope, {
    memberKeys: ["usage", "storage", "privacy"],
    initialOpenKeys: ["storage"],
  });

  group.requestOpen("usage", true);
  group.openKeys; // ["usage", "storage"]
  group.requestOpen("storage", false);
  group.openKeys; // ["usage"]
} finally {
  scope.dispose();
}
```

## Requests and observation

`MultipleOpenableGroupResultType` uses the
[shared transition statuses and rejection reasons](../../../shared/index.md#operation-result-statuses).
Expected rejections carry either `disposed` or `busy`.

| Condition in evaluation order | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed`. |
| A change delivery occupies the group. | `rejected` with `busy`. |
| The key fails non-empty string validation. | `TypeError`. |
| A well-formed key is outside captured membership. | `RangeError`, including for close requests. |
| The target is a value other than a boolean. | `TypeError`. |
| The member already has the requested state. | `unchanged`, retaining the same snapshot without notification. |
| The member changes state. | Commit one snapshot in member order, deliver one change and return `changed` on successful delivery. |

Each change commits a new frozen array before synchronous delivery. Earlier snapshots remain
readable. The `openKeys` reading retains its reference until the next effective change.
`MultipleOpenableGroupChangeType` is a frozen pair of the previous and current snapshots,
and its `current` array is the same object as the committed reading during delivery.
Subscription registration, release, ordered callbacks and failure follow the
[shared delivery rules](../../index.md#subscriptions-and-synchronous-delivery).
Observer failures preserve the commitment.

## Lifetime and composition

Groups sharing a scope retain independent state and observation registrations. Scope
finalisation stops requests and pending delivery and retires registrations. The captured
membership and last open-key snapshot remain readable. No change is emitted during finalisation.
New subscriptions fail and existing releases remain idempotent. Disposal during delivery
cancels remaining callbacks, while a committed request returns `changed` if delivery finishes
without an error. Failed creation follows the [shared setup guarantees](../../index.md#failed-setup).

Multiple Accordion delegates its section membership, requests and observations to this
capability using its Core-owned scope. Hosts and applications supply content, associate controls
with panels and request member states. See the
[integration boundaries](../../../../../project/integration-boundaries.md) and
[quality guide](../../../quality.md#checks) for those ownership and evidence boundaries.

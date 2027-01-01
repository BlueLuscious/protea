# Progress

Status: **Determinate measurement with a fixed total**

`Progress.create(scope, options)` returns a `Progressible` with readonly `value` and
`total`, `report(value)` and `subscribeProgressChange(listener)`. Import the frozen creation API
and its types from `@luscious-garden/protea-components/capabilities/progress`, the capability
aggregate or the Components root. The [API guide](../../exports.md#capability-entries) lists
their matching exports.

Use [DiscoverableProgress](discoverable/index.md) when the work starts before the total is available.

The capability owns the accepted measurement. The application owns the work and reports an
absolute value in the same unit as the total. It can use the capability directly without a component
family. The caller supplies an active [ComponentScope](../../../core/lifetime/index.md#contracts) and
retains disposal authority.

## Construction and readings

`ProgressibleOptionsType` captures one finite `total > 0` for the capability's lifetime. Omit
`initialValue` to start at zero. A supplied initial value must be finite and within `[0, total]`.
Explicit `undefined` is invalid. Non-numbers throw `TypeError`. Non-finite or out-of-range
numbers throw `RangeError`. An initial reading or report of negative zero is represented as zero.

Creation establishes the initial reading without a notification. Later changes to the options
object do not reconfigure the capability. The caller's object is neither frozen nor adopted.
Instances retain independent values and subscriptions even when they share a scope.

```ts
import { Scope } from "@luscious-garden/protea-core";
import { Progress } from "@luscious-garden/protea-components/capabilities/progress";

const scope = Scope.create();
try {
  const progress = Progress.create(scope, { total: 3 });
  progress.report(1.5);
} finally {
  scope.dispose();
}
```

Both fractions and decreases within the range are valid. Read `value` and `total` to derive
a fraction for a host. Geometry, fill direction, rounding and accessible naming belong to that
host. Reaching the total permits later reports and does not finalise the capability or establish
the work's success.

## Reports and observation

`ProgressibleResultType` uses the immutable `progressibleResultStatuses` vocabulary and its derived
`ProgressibleResultStatusType`. Rejections use only `disposed` or `busy` from the
[shared reasons](../../shared/index.md#rejection-reasons).

| Condition | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed` before any other report work. |
| A report or its delivery occupies this capability. | `rejected` with `busy`, including an equal report. |
| An active, idle report is not a number. | `TypeError`, without a commitment or notification. |
| Its number is non-finite or outside `[0, total]`. | `RangeError`, without a commitment or notification. |
| The valid value equals the accepted reading. | `unchanged`, without notification. |
| A differing valid value is reported. | Commit it, deliver eligible observers synchronously and return `changed`. |

Each effective change supplies a frozen `ProgressibleChangeType` with numeric `previous` and
`current` readings. The fixed total remains available on the capability. Subscriptions observe
future changes without replay and return independent, idempotent releases. They follow the
[shared delivery rules](../index.md#subscriptions-and-synchronous-delivery). Additions wait for
the next delivery, removals can cancel pending turns, and failures are reported after remaining
eligible callbacks have been attempted. A failure does not undo the committed measurement.

## Lifetime and composition

Scope finalisation stops reports and delivery, retires registrations and preserves the last
`value` and fixed `total`. New subscriptions throw. If an observer finalises the scope during
delivery, remaining callbacks stop. The committed report still returns `changed` unless a
callback failed. Failed construction preserves the borrowed scope and follows the
[shared setup guarantees](../index.md#failed-setup).

The [sample export](../../../../../../examples/web/README.md#try-the-sample-export) supplies
integer counts and rejects decreases as application policy. The capability retains the only accepted
count. The native connection reads the initial sample and observes changes for its bar and text.
The application separately owns **Finish export** and its result. The
[integration boundaries](../../../../project/integration-boundaries.md) own host responsibilities,
and the [quality guide](../../quality.md#checks) maps runtime and packed-consumer coverage.

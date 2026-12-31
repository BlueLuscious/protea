# Meter

Status: **Observable scalar readings within fixed bounds**

`Meter.create(scope, { min, max, initialValue })` returns a live `MeterReading` with readonly
`min`, `max` and `value`, `report(value)` and `subscribeValueChange(listener)`. Import the frozen
API and its contracts from `@luscious-garden/protea-components/capabilities/meter`, the capability
aggregate or the Components root. The [API guide](../../exports.md#capability-entries) lists the
exports.

Meter owns an accepted scalar reading, such as used storage or a temperature in a stated range.
It accepts increases and decreases. The application owns the source and unit of the reading,
thresholds and any resulting effects. Use [Progress](../progress/index.md) when a value expresses
work completed towards a total.

## Construction and reports

Supply an active [ComponentScope](../../../core/lifetime/index.md#contracts) and an options object.
The finite bounds must satisfy `min < max`. The explicit initial value and each later report
must be finite and within `[min, max]`, with both endpoints included. Negative bounds and fractional
values are supported. Negative zero is represented as zero. Construction captures the supplied
numbers and establishes the initial value without notifying observers.

```ts
import { Scope } from "@luscious-garden/protea-core";
import { Meter } from "@luscious-garden/protea-components/capabilities/meter";

const scope = Scope.create();

try {
  const storage = Meter.create(scope, { min: 0, max: 100, initialValue: 72 });

  scope.addCleanup(storage.subscribeValueChange(({ current }) => {
    console.log(`${current}% used`);
  }));

  storage.report(86);
  storage.report(64.5);
} finally {
  scope.dispose();
}
```

Non-numbers and invalid options shapes throw `TypeError`. Non-finite numbers, unordered bounds
and out-of-range values throw `RangeError`. A failed report preserves the previous accepted
reading. Failed construction preserves the borrowed scope.

## Observation and lifetime

`MeterResultType` uses the [shared operation results](../../shared/index.md#operation-result-statuses).
A report first checks for `disposed`, then `busy`. An equal value returns `unchanged`. A changed
value commits before synchronous delivery. Subscribers receive frozen `MeterChangeType` messages
with numeric `previous` and `current` values. Read `value` for the initial state, then subscribe
for later changes. Each registration has an independent idempotent release and follows the
[shared delivery rules](../index.md#subscriptions-and-synchronous-delivery).

Observer exceptions preserve the committed reading and remaining eligible deliveries are
attempted. Scope finalisation retires registrations and preserves the bounds and last reading.
New subscriptions throw and reports return `rejected` with `disposed`.

In the [storage example](../../../../../../examples/web/README.md#try-the-storage-meter), the
host projects accepted readings into a labelled `<meter>`. An independent observer supplies
the application's warning at 80 percent. Native regions and the warning text belong to that
integration.

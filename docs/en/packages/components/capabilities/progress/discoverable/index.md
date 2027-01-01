# DiscoverableProgress

Status: **Progress with a total established during the work**

`DiscoverableProgress.create(scope)` returns a `DiscoverableProgressible` with a readonly
`reading`, `discoverTotal(total, initialValue?)`, `report(value)` and
`subscribeProgressChange(listener)`. Import the frozen API from
`@luscious-garden/protea-components/capabilities/progress/discoverable`, the capability aggregate
or the Components root. Use [Progress](../index.md) when the total is available at creation.

The capability owns its accepted measurement. The application owns the work, its unit and its
outcome. The caller supplies an active [ComponentScope](../../../../core/lifetime/index.md#contracts)
and retains disposal authority.

## Readings and reports

The initial `ProgressReadingType` is a frozen snapshot with `mode: "indeterminate"`. Discovery
commits a frozen `"determinate"` reading with `total` and `value` in one operation. Use
`progressReadingModes` to narrow the reading. The total must be finite and greater than zero.
The initial value defaults to zero and can include work already completed when the total arrives.
Each value must be finite and within `[0, total]`. Negative zero is represented as zero.

```ts
import { Scope } from "@luscious-garden/protea-core";
import {
  DiscoverableProgress,
  progressReadingModes,
} from "@luscious-garden/protea-components/capabilities/progress/discoverable";

const scope = Scope.create();

try {
  const progress = DiscoverableProgress.create(scope);

  scope.addCleanup(progress.subscribeProgressChange(({ current }) => {
    if (current.mode === progressReadingModes.determinate) {
      console.log(`${current.value} of ${current.total}`);
    }
  }));

  progress.discoverTotal(120);
  progress.report(30);
  progress.report(120);
} finally {
  scope.dispose();
}
```

After discovery, the total remains fixed. Reports may increase or decrease the absolute value
and may include fractions. Reaching the total leaves the capability active. The application
handles the final result and decides how to represent empty work.

## Results and lifetime

`DiscoverableProgressResultType` uses the [progress statuses](../index.md#reports-and-observation).
The shared `disposed` and `busy` reasons take priority, in that order. The variant adds the
`discoverableProgressRejectionReasons` vocabulary for the two total-related refusals.

| Condition | Outcome |
| --- | --- |
| The scope is terminal. | `rejected` with `disposed`. |
| A report or discovery occupies the capability. | `rejected` with `busy`. |
| A report arrives before discovery. | `rejected` with `total-unknown`. |
| Discovery is repeated after the total is known. | `rejected` with `total-already-known`. |
| An eligible total or reading is invalid. | Non-numbers throw `TypeError`. Non-finite or out-of-range numbers throw `RangeError`. The current reading is preserved. |
| A valid report repeats the accepted value. | `unchanged`, with no notification. |
| Discovery succeeds or a report changes the reading. | Commit the new reading, deliver its change synchronously and return `changed`. |

Subscriptions receive frozen `ProgressReadingChangeType` messages with `previous` and `current`
snapshots. Read `reading` for the initial state. Subscriptions observe future changes, including
the transition to a known total, and return independent idempotent releases. Observer exceptions
preserve the committed reading and follow the
[shared delivery rules](../../index.md#subscriptions-and-synchronous-delivery).

Finalising the scope retires registrations and preserves the last reading. Further reports and
discoveries are rejected and new subscriptions throw. The
[native import](../../../../../../../examples/web/README.md#try-the-sample-import) projects an
indeterminate reading by leaving out the native `value` attribute. Once discovery commits, it
projects the total and value, including zero, and displays the separate application status.

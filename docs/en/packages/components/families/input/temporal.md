# Temporal Inputs

Status: **Portable editors for dates, clock times and local date-times**

The [Input family](index.md) offers three members for confirmed temporal values. Each owns an
independent value and lifetime and exposes the same string-based request and observation contract.

| Member | Confirmed domain | Initial or requested input | Confirmed spelling |
| --- | --- | --- | --- |
| `DateInput` | A date in the proleptic Gregorian calendar. | `02024-02-29` | `2024-02-29` |
| `TimeInput` | A clock time with optional seconds and millisecond precision. | `09:30:15.250` | `09:30:15.25` |
| `LocalDateTimeInput` | A date and clock time committed together. | `2024-02-29 14:30:00` | `2024-02-29T14:30` |

## Construction

Each member has its own class. The [family entries](../../exports.md#family-entries) list the
creation APIs, classes and common types. The frozen member APIs satisfy `TemporalInputApi`
and the live instances implement `TemporalInputInstance`.

`TemporalInputOptionsType` provides an optional `initialValue` string. Omit the options or
initial value to start with `""`. An explicit empty string starts in the same cleared state.
Malformed options or a supplied non-string initial value throw `TypeError`. An initial string
outside the member's domain throws `RangeError`. Construction normalises admitted values and
emits no initial change.

```ts
import { Component } from "@luscious-garden/protea-core";
import { LocalDateTimeInput } from "@luscious-garden/protea-components/input/local-date-time";
import { TimeInputComponent } from "@luscious-garden/protea-components/input/time";

const appointment = LocalDateTimeInput.create({ initialValue: "2024-02-29 14:30:00" });
const reminder = Component.create(TimeInputComponent, undefined);

appointment.value; // "2024-02-29T14:30"
reminder.requestValue("09:30:15.250");
reminder.value; // "09:30:15.25"

appointment.dispose();
reminder.dispose();
```

## Value rules

- A date uses `YYYY-MM-DD`. The year is positive and uses at least four decimal digits. The
  month and day each use two digits and must form a valid date, including leap days. Readback
  removes leading year zeroes beyond the four required digits.
- A time uses `HH:mm`, optionally followed by `:ss` and a fraction of one to three digits.
  Hours range from `00` to `23`. Minutes and seconds range from `00` to `59`. Readback omits
  trailing fractional zeroes and omits zero seconds when no fraction remains.
- A local date-time joins a valid date and time with `T` or a space. Readback uses `T` and
  canonicalises both parts as one value. A local date-time carries no offset or time zone.
- All three members accept `""` as an explicit clear.

The host owns formatting, incomplete editing and contextual native constraints such as `min`,
`max` and `step`. The application owns the choice of time zone, resolution to an instant and
scheduling. It can use the confirmed strings to coordinate multiple presentations.

## Requests and observations

`requestValue(candidate)` first checks the instance's lifetime and occupation. An idle, active
instance throws `TypeError` for a non-string and returns `rejected` with reason `denied` for
a string outside the selected domain. A refusal preserves the current value and emits no
change. Admitted strings are normalised before comparison, so equivalent spellings return
`unchanged`. A different confirmed string commits once and is readable during synchronous
`subscribeValueChange` delivery. The snapshot contains canonical `previous` and `current`
values, including the empty string when cleared.

The [common Input rules](index.md#requests-and-observations) own reentrancy, observer failures,
disposal and terminal readback. The [temporal example](../../../../../../examples/web/README.md#try-the-temporal-inputs)
keeps draft editing in the host and uses separate actions for applying a complete value,
cancelling a draft and clearing the confirmed value.

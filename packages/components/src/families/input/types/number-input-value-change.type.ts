import type { TConfirmedValueChange } from "./internal/confirmed-value-change.type.js";

/** @description A frozen snapshot of a committed change to a NumberInput's safe integer value. */
export type NumberInputValueChangeType = TConfirmedValueChange<number>;

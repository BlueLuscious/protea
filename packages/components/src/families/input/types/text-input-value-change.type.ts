import type { TConfirmedValueChange } from "./internal/confirmed-value-change.type.js";

/** @description A frozen snapshot of a committed change to a TextInput's exact string value. */
export type TextInputValueChangeType = TConfirmedValueChange<string>;

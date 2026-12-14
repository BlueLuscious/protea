import type { TConfirmedValueChange } from "../../../shared/types/internal/confirmed-value-change.type.js";

/** @description A frozen snapshot of a committed change to a TextField's exact string value. */
export type TextFieldValueChangeType = TConfirmedValueChange<string>;

import type { TConfirmedValueChange } from "../../../shared/types/internal/confirmed-value-change.type.js";

/** @description A frozen snapshot of a committed change to a NumberField's safe integer value. */
export type NumberFieldValueChangeType = TConfirmedValueChange<number>;

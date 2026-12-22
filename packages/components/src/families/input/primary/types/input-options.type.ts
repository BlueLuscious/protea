import type { InputtableOptionsType } from "../../../../capabilities/inputting/primary/types/inputtable-options.type.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/primary/types/inputtable-value.type.js";

/**
 * @description Configures the initial value and admission policy of a generic Input instance.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 */
export type InputOptionsType<
  Value extends InputtableValueType,
> = InputtableOptionsType<Value>;

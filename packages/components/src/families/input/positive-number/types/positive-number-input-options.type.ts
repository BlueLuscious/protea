import type { NumberInputOptionsType } from "../../number/types/number-input-options.type.js";

/** @description Configures a strictly positive initial value and its numeric domain. */
export type PositiveNumberInputOptionsType = Omit<NumberInputOptionsType, "sign"> & {
  /** @description The member fixes the sign restriction at strictly positive. */
  readonly sign?: never;
};

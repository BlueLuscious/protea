import type { SelectOption } from "../../shared/contracts/select-option.contract.js";

/** @description Configures a MultipleSelect with fixed choices and optional initial membership. */
export type MultipleSelectOptionsType = {
  /** @description Non-empty ordered options with unique values, captured at creation. */
  readonly options: readonly SelectOption[];
  /** @description Initial selected values, including disabled options, defaulting to an empty selection. */
  readonly initialSelectedValues?: readonly string[];
};

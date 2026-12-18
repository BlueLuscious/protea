import { Inputtable } from "../runtime/inputtable.js";
import type { InputtingApi } from "../contracts/inputting-api.contract.js";

/** @description Immutable stateless factory for confirmed values within borrowed lifetimes. */
export const Inputting = Object.freeze<InputtingApi>({
  create(scope, options) {
    return new Inputtable(scope, options);
  },
});

export type { InputtingApi };
export { inputtableResultStatuses } from "../constants/inputtable-result-statuses.constant.js";
export type { Inputtable } from "../contracts/inputtable.contract.js";
export type { InputtableOptionsType } from "../types/inputtable-options.type.js";
export type { InputtableResultStatusType } from "../types/inputtable-result-status.type.js";
export type { InputtableResultType } from "../types/inputtable-result.type.js";
export type { InputtableValueChangeType } from "../types/inputtable-value-change.type.js";
export type { InputtableValueType } from "../types/inputtable-value.type.js";

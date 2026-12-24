import { Inputtable } from "./primary/runtime/inputtable.js";
import type { InputtingApi } from "./primary/contracts/inputting-api.contract.js";

/** @description Immutable stateless factory for confirmed values within borrowed lifetimes. */
export const Inputting = Object.freeze<InputtingApi>({
  create(scope, options) {
    return new Inputtable(scope, options);
  },
});

export type { InputtingApi };
export { inputtableResultStatuses } from "./primary/constants/inputtable-result-statuses.constant.js";
export type { Inputtable } from "./primary/contracts/inputtable.contract.js";
export type { InputtableOptionsType } from "./primary/types/inputtable-options.type.js";
export type { InputtableResultStatusType } from "./primary/types/inputtable-result-status.type.js";
export type { InputtableResultType } from "./primary/types/inputtable-result.type.js";
export type { InputtableValueChangeType } from "./primary/types/inputtable-value-change.type.js";
export type { InputtableValueType } from "./primary/types/inputtable-value.type.js";
export type { ConfirmedValueResultType } from "./primary/types/confirmed-value-result.type.js";

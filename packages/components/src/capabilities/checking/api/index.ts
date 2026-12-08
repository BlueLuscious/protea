import { Checkable } from "../runtime/checkable.js";
import type { CheckingApi } from "../contracts/checking-api.contract.js";

/** @description Immutable stateless factory for checked state within a borrowed lifetime. */
export const Checking = Object.freeze<CheckingApi>({
  create(scope, options) {
    return new Checkable(scope, options);
  },
});

export type { CheckingApi };
export { checkableResultStatuses } from "../constants/checkable-result-statuses.constant.js";
export type { Checkable } from "../contracts/checkable.contract.js";
export type { CheckedStateAuthority } from "../contracts/checked-state-authority.contract.js";
export type { CheckableChangeType } from "../types/checkable-change.type.js";
export type { CheckableOptionsType } from "../types/checkable-options.type.js";
export type { CheckableResultStatusType } from "../types/checkable-result-status.type.js";
export type { CheckableResultType } from "../types/checkable-result.type.js";

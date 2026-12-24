import { Checkable } from "./primary/runtime/checkable.js";
import type { CheckingApi } from "./primary/contracts/checking-api.contract.js";

/** @description Immutable stateless factory for checked state within a borrowed lifetime. */
export const Checking = Object.freeze<CheckingApi>({
  create(scope, options) {
    return new Checkable(scope, options);
  },
});

export type { CheckingApi };
export { checkableResultStatuses } from "./primary/constants/checkable-result-statuses.constant.js";
export type { Checkable } from "./primary/contracts/checkable.contract.js";
export type { CheckedStateAuthority } from "./primary/contracts/checked-state-authority.contract.js";
export type { CheckableChangeType } from "./primary/types/checkable-change.type.js";
export type { CheckableOptionsType } from "./primary/types/checkable-options.type.js";
export type { CheckableResultStatusType } from "./primary/types/checkable-result-status.type.js";
export type { CheckableResultType } from "./primary/types/checkable-result.type.js";

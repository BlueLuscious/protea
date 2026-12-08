import { Openable } from "../runtime/openable.js";
import type { OpeningApi } from "../contracts/opening-api.contract.js";

/** @description Immutable stateless construction owner for portable logical opening. */
export const Opening = Object.freeze<OpeningApi>({
  create(scope, options) {
    return new Openable(scope, options);
  },
});

export type { OpeningApi };
export { openableResultStatuses } from "../constants/openable-result-statuses.constant.js";
export type { OpenStateAuthority } from "../contracts/open-state-authority.contract.js";
export type { Openable } from "../contracts/openable.contract.js";
export type { OpenableChangeType } from "../types/openable-change.type.js";
export type { OpenableOptionsType } from "../types/openable-options.type.js";
export type { OpenableResultStatusType } from "../types/openable-result-status.type.js";
export type { OpenableResultType } from "../types/openable-result.type.js";

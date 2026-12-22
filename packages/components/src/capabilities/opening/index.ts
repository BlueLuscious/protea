import { Openable } from "./primary/runtime/openable.js";
import type { OpeningApi } from "./primary/contracts/opening-api.contract.js";

/** @description Immutable stateless construction owner for portable logical opening. */
export const Opening = Object.freeze<OpeningApi>({
  create(scope, options) {
    return new Openable(scope, options);
  },
});

export type { OpeningApi };
export { openableResultStatuses } from "./primary/constants/openable-result-statuses.constant.js";
export type { OpenStateAuthority } from "./primary/contracts/open-state-authority.contract.js";
export type { Openable } from "./primary/contracts/openable.contract.js";
export type { OpenableChangeType } from "./primary/types/openable-change.type.js";
export type { OpenableOptionsType } from "./primary/types/openable-options.type.js";
export type { OpenableResultStatusType } from "./primary/types/openable-result-status.type.js";
export type { OpenableResultType } from "./primary/types/openable-result.type.js";

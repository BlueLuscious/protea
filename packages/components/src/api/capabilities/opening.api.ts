import { Openable } from "../../capabilities/opening/openable/runtime/openable.js";
import type { OpeningApi } from "../contracts/capabilities/opening-api.contract.js";

/** @description Immutable stateless construction owner for portable logical opening. */
export const Opening = Object.freeze<OpeningApi>({
  create(scope, options) {
    return new Openable(scope, options);
  },
});

export type { OpeningApi };
export { openableResultStatuses } from "../../capabilities/opening/openable/constants/openable-result-statuses.constant.js";
export type { OpenStateAuthority } from "../../capabilities/opening/openable/contracts/open-state-authority.contract.js";
export type { Openable } from "../../capabilities/opening/openable/contracts/openable.contract.js";
export type { OpenableChangeType } from "../../capabilities/opening/openable/types/openable-change.type.js";
export type { OpenableOptionsType } from "../../capabilities/opening/openable/types/openable-options.type.js";
export type { OpenableResultStatusType } from "../../capabilities/opening/openable/types/openable-result-status.type.js";
export type { OpenableResultType } from "../../capabilities/opening/openable/types/openable-result.type.js";

import { ExclusiveOpenableGroup } from "../runtime/exclusive-openable-group.js";
import type { ExclusiveOpeningApi } from "../contracts/exclusive-opening-api.contract.js";

/** @description Immutable public factory for scoped exclusive opening groups. */
export const ExclusiveOpening = Object.freeze<ExclusiveOpeningApi>({
  create(scope, options) {
    return new ExclusiveOpenableGroup(scope, options);
  },
});

export type { ExclusiveOpeningApi };
export { exclusiveOpenableGroupResultStatuses } from "../constants/exclusive-openable-group-result-statuses.constant.js";
export type { ExclusiveOpenableGroup } from "../contracts/exclusive-openable-group.contract.js";
export type { ExclusiveOpenableGroupChangeType } from "../types/exclusive-openable-group-change.type.js";
export type { ExclusiveOpenableGroupOptionsType } from "../types/exclusive-openable-group-options.type.js";
export type { ExclusiveOpenableGroupResultStatusType } from "../types/exclusive-openable-group-result-status.type.js";
export type { ExclusiveOpenableGroupResultType } from "../types/exclusive-openable-group-result.type.js";

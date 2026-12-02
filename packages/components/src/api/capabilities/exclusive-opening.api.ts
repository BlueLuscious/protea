import { ExclusiveOpenableGroup } from "../../capabilities/opening/exclusive-openable-group/runtime/exclusive-openable-group.js";
import type { ExclusiveOpeningApi } from "../contracts/capabilities/exclusive-opening-api.contract.js";

/** @description Immutable public factory for scoped exclusive opening groups. */
export const ExclusiveOpening = Object.freeze<ExclusiveOpeningApi>({
  create(scope, options) {
    return new ExclusiveOpenableGroup(scope, options);
  },
});

export type { ExclusiveOpeningApi };
export { exclusiveOpenableGroupResultStatuses } from "../../capabilities/opening/exclusive-openable-group/constants/exclusive-openable-group-result-statuses.constant.js";
export type { ExclusiveOpenableGroup } from "../../capabilities/opening/exclusive-openable-group/contracts/exclusive-openable-group.contract.js";
export type { ExclusiveOpenableGroupChangeType } from "../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-change.type.js";
export type { ExclusiveOpenableGroupOptionsType } from "../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-options.type.js";
export type { ExclusiveOpenableGroupResultStatusType } from "../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-result-status.type.js";
export type { ExclusiveOpenableGroupResultType } from "../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-result.type.js";

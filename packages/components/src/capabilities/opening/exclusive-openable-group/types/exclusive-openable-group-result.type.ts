import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { exclusiveOpenableGroupResultStatuses } from "../constants/exclusive-openable-group-result-statuses.constant.js";

/**
 * @description The normal outcome of a request to change a member's opening state.
 * @remarks Validation and observer failures propagate separately.
 */
export type ExclusiveOpenableGroupResultType =
  | {
      /** @description The group committed a different open key. */
      readonly status: typeof exclusiveOpenableGroupResultStatuses.changed;
    }
  | {
      /** @description The requested member state was already effective. */
      readonly status: typeof exclusiveOpenableGroupResultStatuses.unchanged;
    }
  | {
      /** @description The group rejected the request before commitment. */
      readonly status: typeof exclusiveOpenableGroupResultStatuses.rejected;
      /** @description The borrowed scope has ended or the group is delivering a change. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

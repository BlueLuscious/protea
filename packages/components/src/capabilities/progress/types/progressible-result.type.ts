import type { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import type { progressibleResultStatuses } from "../constants/progressible-result-statuses.constant.js";

/**
 * @description The normal outcome of a synchronous progress report.
 * @remarks Validation and observer failures propagate separately.
 */
export type ProgressibleResultType =
  | {
      /** @description An effective change was committed. */
      readonly status: typeof progressibleResultStatuses.changed;
    }
  | {
      /** @description The reported value was already effective. */
      readonly status: typeof progressibleResultStatuses.unchanged;
    }
  | {
      /** @description The report was rejected before commitment. */
      readonly status: typeof progressibleResultStatuses.rejected;
      /** @description The borrowed lifetime ended or this measurement is already occupied. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

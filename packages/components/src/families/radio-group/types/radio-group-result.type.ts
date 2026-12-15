import type { CapabilityRejectionReasonType } from "../../../shared/types/capability-rejection-reason.type.js";
import type { radioGroupResultStatuses } from "../constants/radio-group-result-statuses.constant.js";

/** @description The normal outcome of a synchronous radio group selection request. */
export type RadioGroupResultType =
  | {
      /** @description The requested key became selected. */
      readonly status: typeof radioGroupResultStatuses.changed;
    }
  | {
      /** @description The requested key was already selected. */
      readonly status: typeof radioGroupResultStatuses.unchanged;
    }
  | {
      /** @description The request was rejected. */
      readonly status: typeof radioGroupResultStatuses.rejected;
      /** @description Why the request could not proceed. */
      readonly reason: CapabilityRejectionReasonType;
    };

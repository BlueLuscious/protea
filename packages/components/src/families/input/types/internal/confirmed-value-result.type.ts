import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description The normal outcome of requesting a confirmed value. */
export type TConfirmedValueResult =
  | {
      /** @description The owner committed a different value. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The normalised value equals the current value. */
      readonly status: typeof operationResultStatuses.unchanged;
    }
  | {
      /** @description The owner declined the request before commitment. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The owner has ended or is delivering another change. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

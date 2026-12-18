import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Normal confirmation outcomes shared by the capability and specialised editors. */
export type TConfirmedValueResult =
  | {
      /** @description The owner committed a different value. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The prepared value equals the current value. */
      readonly status: typeof operationResultStatuses.unchanged;
    }
  | {
      /** @description The request was declined before commitment. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The owner has ended or is handling another request. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

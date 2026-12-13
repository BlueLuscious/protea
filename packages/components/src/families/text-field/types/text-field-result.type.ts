import type { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import type { operationResultStatuses } from "../../../shared/constants/operation-result-statuses.constant.js";

/**
 * @description The normal outcome of a synchronous text value request.
 * @remarks Invalid input and observer failures propagate separately.
 */
export type TextFieldResultType =
  | {
      /** @description The field committed a different value. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The requested string exactly matched the current value. */
      readonly status: typeof operationResultStatuses.unchanged;
    }
  | {
      /** @description The field declined the request before commitment. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The instance has ended or is delivering another change. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

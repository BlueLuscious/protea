import type { operationResultStatuses } from "../../constants/operation-result-statuses.constant.js";
import type { CapabilityRejectionReasonType } from "../capability-rejection-reason.type.js";

/**
 * @description Shared structural result for synchronous transitions with domain-specific refusal reasons.
 * @typeParam Reason - The rejection reasons supported by this operation.
 */
export type TTransitionResult<Reason extends CapabilityRejectionReasonType> =
  | {
      /** @description The requested transition changed the committed state. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The requested state was already committed. */
      readonly status: typeof operationResultStatuses.unchanged;
    }
  | {
      /** @description The request was rejected. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The domain-specific cause of rejection. */
      readonly reason: Reason;
    };

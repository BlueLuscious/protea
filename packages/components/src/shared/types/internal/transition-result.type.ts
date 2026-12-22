import type { operationResultStatuses } from "../../constants/operation-result-statuses.constant.js";
import type { CapabilityRejectionReasonType } from "../capability-rejection-reason.type.js";

/**
 * @description Shared structural result for synchronous transitions with domain-specific refusal reasons.
 * @typeParam Reason - The rejection reasons supported by this operation.
 */
export type TTransitionResult<Reason extends CapabilityRejectionReasonType> =
  | { readonly status: typeof operationResultStatuses.changed }
  | { readonly status: typeof operationResultStatuses.unchanged }
  | { readonly status: typeof operationResultStatuses.rejected; readonly reason: Reason };

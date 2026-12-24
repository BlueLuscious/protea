import type { capabilityRejectionReasons } from "../../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { operationResultStatuses } from "../../../../../shared/constants/operation-result-statuses.constant.js";

/** @description A value request refused by the domain policy. */
export type TInputtableDenial = {
  /** @description The value request was rejected before commitment. */
  readonly status: typeof operationResultStatuses.rejected;
  /** @description The predicate refused the requested value. */
  readonly reason: typeof capabilityRejectionReasons.denied;
};

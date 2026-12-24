import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";

/**
 * @description The normal outcome of a synchronous opening request.
 * @remarks Exceptions propagate separately and do not establish refusal or rollback.
 */
export type OpenableResultType = TTransitionResult<CapabilityRejectionReasonType>;

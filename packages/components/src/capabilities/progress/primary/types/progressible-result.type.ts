import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";

/**
 * @description The normal outcome of a synchronous progress report.
 * @remarks Validation and observer failures propagate separately.
 */
export type ProgressibleResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

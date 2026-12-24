import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";

/**
 * @description The normal outcome of a request to change a member's opening state.
 * @remarks Validation and observer failures propagate separately.
 */
export type ExclusiveOpenableGroupResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

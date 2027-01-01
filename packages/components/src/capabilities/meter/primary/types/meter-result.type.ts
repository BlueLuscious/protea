import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";

/**
 * @description The normal outcome of a synchronous meter report.
 * @remarks Validation and observer failures propagate separately.
 */
export type MeterResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

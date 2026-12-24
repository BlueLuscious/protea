import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";

/** @description The normal outcome of a synchronous radio group selection request. */
export type RadioGroupResultType = TTransitionResult<CapabilityRejectionReasonType>;

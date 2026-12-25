import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";
import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";

/** @description The normal outcome of a synchronous multiple selection request. */
export type MultipleSelectResultType = TTransitionResult<CapabilityRejectionReasonType>;

import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";

/** @description Normal outcomes of a synchronous boolean state request. */
export type TBooleanResult = TTransitionResult<CapabilityRejectionReasonType>;

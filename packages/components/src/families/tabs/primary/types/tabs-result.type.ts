import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";

/** @description The normal outcome of a synchronous tab selection request. */
export type TabsResultType = TTransitionResult<CapabilityRejectionReasonType>;

import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";

/** @description Normal outcomes of a synchronous multiple opening request. */
export type MultipleOpenableGroupResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

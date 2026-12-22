import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";

/**
 * @description The normal outcome of a multiple Accordion section request.
 * @remarks Input and observer failures propagate separately.
 */
export type MultipleAccordionResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

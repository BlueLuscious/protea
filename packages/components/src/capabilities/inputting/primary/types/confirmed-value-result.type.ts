import type { TTransitionResult } from "../../../../shared/types/internal/transition-result.type.js";
import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";

/** @description Normal confirmation outcomes shared by the capability and specialised editors. */
export type ConfirmedValueResultType = TTransitionResult<typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy>;

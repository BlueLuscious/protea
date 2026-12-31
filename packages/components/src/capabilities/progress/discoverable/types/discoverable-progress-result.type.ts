import type { progressibleResultStatuses } from "../../primary/constants/progressible-result-statuses.constant.js";
import type { ProgressibleResultType } from "../../primary/types/progressible-result.type.js";
import type { discoverableProgressRejectionReasons } from "../constants/discoverable-progress-rejection-reasons.constant.js";

/**
 * @description The normal outcome of synchronously establishing a total or reporting a reading.
 * @remarks Validation and observer failures propagate separately.
 */
export type DiscoverableProgressResultType = ProgressibleResultType | {
  /** @description The current reading mode refused this operation. */
  readonly status: typeof progressibleResultStatuses.rejected;
  /** @description Whether the operation needed an unknown or known total. */
  readonly reason: typeof discoverableProgressRejectionReasons[keyof typeof discoverableProgressRejectionReasons];
};

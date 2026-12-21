import type { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import type { CapabilityRejectionReasonType } from "../../../../shared/types/capability-rejection-reason.type.js";

/**
 * @description The normal outcome of a synchronous pressed-state inversion.
 * @remarks Observer failures propagate separately and preserve the commitment.
 */
export type ToggleButtonResultType =
  | {
      /** @description The instance committed the opposite pressed value. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The instance refused the request before commitment. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The instance is disposed, occupied or disabled. */
      readonly reason: CapabilityRejectionReasonType;
    };

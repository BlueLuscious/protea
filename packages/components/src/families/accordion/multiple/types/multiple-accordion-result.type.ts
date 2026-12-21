import type { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import type { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/**
 * @description The normal outcome of a multiple Accordion section request.
 * @remarks Input and observer failures propagate separately.
 */
export type MultipleAccordionResultType =
  | {
      /** @description The group committed a new open membership. */
      readonly status: typeof operationResultStatuses.changed;
    }
  | {
      /** @description The requested section state was already effective. */
      readonly status: typeof operationResultStatuses.unchanged;
    }
  | {
      /** @description The group declined the request before commitment. */
      readonly status: typeof operationResultStatuses.rejected;
      /** @description The scope has ended or the group is occupied by delivery. */
      readonly reason: typeof capabilityRejectionReasons.disposed | typeof capabilityRejectionReasons.busy;
    };

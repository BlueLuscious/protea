import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description The closed vocabulary for normal exclusive opening outcomes. */
export const exclusiveOpenableGroupResultStatuses = Object.freeze({
  /** @description The group committed a different open key. */
  changed: operationResultStatuses.changed,
  /** @description The member already had the requested opening state. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The group was busy or its borrowed scope had ended. */
  rejected: operationResultStatuses.rejected,
} as const);

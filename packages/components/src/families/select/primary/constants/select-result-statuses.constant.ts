import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a selection request. */
export const selectResultStatuses = Object.freeze({
  /** @description The differing target became effective. */
  changed: operationResultStatuses.changed,
  /** @description The requested value was already effective. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request did not proceed to an accepted transition. */
  rejected: operationResultStatuses.rejected,
} as const);

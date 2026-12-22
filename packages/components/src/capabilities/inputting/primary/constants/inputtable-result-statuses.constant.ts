import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a confirmed-value request. */
export const inputtableResultStatuses = Object.freeze({
  /** @description A differing value was committed. */
  changed: operationResultStatuses.changed,
  /** @description The admitted value was already confirmed. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request was refused before commitment. */
  rejected: operationResultStatuses.rejected,
} as const);

import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a checked-state request. */
export const checkableResultStatuses = Object.freeze({
  /** @description A differing target became effective. */
  changed: operationResultStatuses.changed,
  /** @description The target was already effective. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request was refused before an observed commitment. */
  rejected: operationResultStatuses.rejected,
} as const);

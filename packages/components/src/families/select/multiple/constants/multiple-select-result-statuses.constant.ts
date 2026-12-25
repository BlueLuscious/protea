import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a multiple selection request. */
export const multipleSelectResultStatuses = Object.freeze({
  /** @description The requested membership became effective. */
  changed: operationResultStatuses.changed,
  /** @description The requested membership was already effective. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request was refused before commitment. */
  rejected: operationResultStatuses.rejected,
} as const);

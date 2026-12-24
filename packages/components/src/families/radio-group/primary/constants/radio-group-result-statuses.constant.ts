import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a radio group selection request. */
export const radioGroupResultStatuses = Object.freeze({
  /** @description The requested choice became selected. */
  changed: operationResultStatuses.changed,
  /** @description The requested choice was already selected. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request did not proceed to a selection change. */
  rejected: operationResultStatuses.rejected,
} as const);

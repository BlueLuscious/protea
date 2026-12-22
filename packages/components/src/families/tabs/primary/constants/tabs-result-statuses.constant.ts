import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a tab selection request. */
export const tabsResultStatuses = Object.freeze({
  /** @description The requested tab became active. */
  changed: operationResultStatuses.changed,
  /** @description The requested tab was already active. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The request did not proceed to a selection change. */
  rejected: operationResultStatuses.rejected,
} as const);

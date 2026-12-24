import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable normal outcomes of a progress report. */
export const progressibleResultStatuses = Object.freeze({
  /** @description A different measurement became effective. */
  changed: operationResultStatuses.changed,
  /** @description The reported measurement already matched the effective value. */
  unchanged: operationResultStatuses.unchanged,
  /** @description The capability could not accept the report in its current state. */
  rejected: operationResultStatuses.rejected,
} as const);

import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";

/** @description Immutable named outcomes of a logical opening request. */
export const openableResultStatuses = Object.freeze({
  /** @description An effective opening change was committed. */
  changed: operationResultStatuses.changed,
  /** @description The requested value was already effective. */
  unchanged: operationResultStatuses.unchanged,
  /** @description An expected condition rejected the request. */
  rejected: operationResultStatuses.rejected,
} as const);

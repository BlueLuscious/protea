/** @description Immutable result statuses shared by Components operations. */
export const operationResultStatuses = Object.freeze({
  /** @description The operation accepted an effective state change. */
  changed: "changed",
  /** @description The requested state was already effective. */
  unchanged: "unchanged",
  /** @description An expected condition refused the operation. */
  rejected: "rejected",
} as const);

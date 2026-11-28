/** @description Immutable normal outcomes of a progress report. */
export const progressibleResultStatuses = Object.freeze({
  /** @description A different measurement became effective. */
  changed: "changed",
  /** @description The reported measurement already matched the effective value. */
  unchanged: "unchanged",
  /** @description The capability could not accept the report in its current state. */
  rejected: "rejected",
} as const);

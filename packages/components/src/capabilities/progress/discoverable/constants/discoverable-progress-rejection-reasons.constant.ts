/** @description Expected refusals related to discovering a progress total. */
export const discoverableProgressRejectionReasons = Object.freeze({
  /** @description An absolute report requires a known total. */
  totalUnknown: "total-unknown",
  /** @description The total was already established for this measurement. */
  totalAlreadyKnown: "total-already-known",
} as const);

/**
 * @description Immutable expected reasons for rejecting a Components operation.
 */
export const capabilityRejectionReasons = Object.freeze({
  /** @description The owning component's logical lifetime has ended. */
  disposed: "disposed",
  /** @description The owner is already handling a request or delivery. */
  busy: "busy",
  /** @description The applicable rules refused the request. */
  denied: "denied",
} as const);

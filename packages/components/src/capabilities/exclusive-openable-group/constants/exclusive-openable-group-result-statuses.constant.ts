/** @description The closed vocabulary for normal exclusive opening outcomes. */
export const exclusiveOpenableGroupResultStatuses = Object.freeze({
  /** @description The group committed a different open key. */
  changed: "changed",
  /** @description The member already had the requested opening state. */
  unchanged: "unchanged",
  /** @description The group was busy or its borrowed scope had ended. */
  rejected: "rejected",
} as const);

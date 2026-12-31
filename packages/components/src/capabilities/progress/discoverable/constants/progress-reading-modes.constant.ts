/** @description Identifies whether a progress reading has a known total. */
export const progressReadingModes = Object.freeze({
  /** @description The total and measured fraction are unavailable. */
  indeterminate: "indeterminate",
  /** @description The total and accepted reading are available. */
  determinate: "determinate",
} as const);

/**
 * @description Configures a ColourInput's initial opaque sRGB colour.
 * @remarks Creation captures the value once. The options object remains caller-owned.
 */
export type ColourInputOptionsType = {
  /** @description The required six-digit hexadecimal colour with a leading hash. */
  readonly initialValue: string;
};

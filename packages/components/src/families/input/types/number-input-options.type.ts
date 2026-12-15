/**
 * @description Configures a NumberInput's initial signed safe integer.
 * @remarks Creation captures the value once. The options object remains caller-owned.
 */
export type NumberInputOptionsType = {
  /** @description The required initial value. Negative zero is stored as zero. */
  readonly initialValue: number;
};

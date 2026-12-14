/**
 * @description Configures a NumberField's initial signed safe integer.
 * @remarks Creation captures the value once. The options object remains caller-owned.
 */
export type NumberFieldOptionsType = {
  /** @description The required initial value. Negative zero is stored as zero. */
  readonly initialValue: number;
};

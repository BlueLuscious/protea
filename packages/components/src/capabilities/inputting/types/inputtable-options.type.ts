import type { InputtableValueType } from "./inputtable-value.type.js";

/**
 * @description Configures an initial confirmed value and its domain policy.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 */
export type InputtableOptionsType<
  Value extends InputtableValueType,
> = {
  /** @description The initial value, which must be admitted by the supplied predicate. */
  readonly initialValue: Value;
  /**
   * @description Admits values in the domain synchronously.
   * @remarks The predicate is captured once and consulted for the initial value and every
   * eligible request, including repeats. It must return a boolean.
   * @param candidate - The supported primitive presented for validation.
   * @returns Whether the candidate belongs to the value domain.
   */
  readonly accepts: (candidate: unknown) => candidate is Value;
};

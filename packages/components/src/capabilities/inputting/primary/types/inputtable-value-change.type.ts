import type { InputtableValueType } from "./inputtable-value.type.js";

/**
 * @description A frozen snapshot of an effective change to a confirmed value.
 * @typeParam Value - The confirmed value domain.
 */
export type InputtableValueChangeType<
  Value extends InputtableValueType,
> = {
  /** @description The confirmed value before the change. */
  readonly previous: Value;
  /** @description The newly confirmed value. */
  readonly current: Value;
};

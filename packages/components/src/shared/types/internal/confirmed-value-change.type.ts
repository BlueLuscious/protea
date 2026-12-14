/**
 * @description A frozen snapshot of an effective change to a confirmed value.
 * @typeParam Value - The value held by the runtime.
 */
export type TConfirmedValueChange<Value> = {
  /** @description The confirmed value before the change. */
  readonly previous: Value;
  /** @description The newly confirmed value. */
  readonly current: Value;
};

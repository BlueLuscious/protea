/** @description One effective change within the captured progress range. */
export type ProgressibleChangeType = {
  /** @description The value before this report. */
  readonly previous: number;
  /** @description The committed value. */
  readonly current: number;
};

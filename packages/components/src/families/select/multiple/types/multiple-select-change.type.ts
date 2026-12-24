/** @description One committed selection change between frozen snapshots in catalogue order. */
export type MultipleSelectChangeType = {
  /** @description The effective selection before commitment. */
  readonly previous: readonly string[];
  /** @description The effective selection after commitment. */
  readonly current: readonly string[];
};

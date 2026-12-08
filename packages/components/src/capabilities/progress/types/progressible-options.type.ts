/** @description The captured range and initial value of a determinate measurement. */
export type ProgressibleOptionsType = {
  /** @description A finite, positive total that stays fixed for this measurement. */
  readonly total: number;
  /** @description A finite value within the range. Omit this field to start at zero. */
  readonly initialValue?: number;
};

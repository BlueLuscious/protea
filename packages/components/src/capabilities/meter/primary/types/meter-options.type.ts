/** @description Supplies the fixed range and first reading for a meter. */
export type MeterOptionsType = {
  /** @description The finite lower bound, strictly less than the upper bound. */
  readonly min: number;
  /** @description The finite upper bound, strictly greater than the lower bound. */
  readonly max: number;
  /** @description The required finite reading within the inclusive range. */
  readonly initialValue: number;
};

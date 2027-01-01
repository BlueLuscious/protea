/** @description The immutable readings before and after one effective meter change. */
export type MeterChangeType = {
  /** @description The committed reading before the accepted report. */
  readonly previous: number;
  /** @description The reading committed by the accepted report. */
  readonly current: number;
};

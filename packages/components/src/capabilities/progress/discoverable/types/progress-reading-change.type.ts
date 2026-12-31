import type { ProgressReadingType } from "./progress-reading.type.js";

/** @description The immutable readings before and after one effective progress change. */
export type ProgressReadingChangeType = {
  /** @description The reading before discovery or the accepted report. */
  readonly previous: ProgressReadingType;
  /** @description The reading committed by discovery or the accepted report. */
  readonly current: ProgressReadingType;
};

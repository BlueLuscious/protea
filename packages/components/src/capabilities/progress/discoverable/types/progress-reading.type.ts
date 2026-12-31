import type { progressReadingModes } from "../constants/progress-reading-modes.constant.js";

/** @description An immutable progress snapshot before or after establishing its total. */
export type ProgressReadingType =
  | {
      /** @description The total is unavailable. */
      readonly mode: typeof progressReadingModes.indeterminate;
    }
  | {
      /** @description The total and current measurement are both known. */
      readonly mode: typeof progressReadingModes.determinate;
      /** @description The finite positive total established by discovery. */
      readonly total: number;
      /** @description The committed measurement between zero and the total, inclusive. */
      readonly value: number;
    };

import type { numberSigns } from "../constants/number-signs.constant.js";

/** @description The sign restriction applied within the configured domain. */
export type NumberSignType = (typeof numberSigns)[keyof typeof numberSigns];

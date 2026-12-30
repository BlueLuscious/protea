import type { NumberSignType } from "../../../shared/types/number-sign.type.js";

/** @description Configures the scale and sign of an exact decimal value. */
export type DecimalRulesOptionsType = {
  /** @description The required number of fractional digits. Omission admits any scale. */
  readonly scale?: number;
  /** @description The sign restriction. Omission admits both signs and zero. */
  readonly sign?: NumberSignType;
};

import type { NumberDomainType } from "../../shared/types/number-domain.type.js";
import type { NumberSignType } from "../../shared/types/number-sign.type.js";

/**
 * @description Configures the initial number and its admission rules.
 * @remarks Creation captures the options. The options object remains caller-owned.
 */
export type NumberInputOptionsType = {
  /** @description The required initial value. Negative zero is stored as zero. */
  readonly initialValue: number;
  /** @description The numeric domain. Omission selects finite numbers. */
  readonly domain?: NumberDomainType;
  /** @description The sign restriction. Omission admits both signs and zero. */
  readonly sign?: NumberSignType;
};

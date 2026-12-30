import type { DecimalRulesOptionsType } from "../rules/types/decimal-rules-options.type.js";

/**
 * @description Configures an exact decimal input's initial value, scale and sign.
 * @remarks Construction captures the options. The options object remains caller-owned.
 */
export type DecimalInputOptionsType = DecimalRulesOptionsType & {
  /** @description The required initial decimal as text. The sign of zero is removed. */
  readonly initialValue: string;
};

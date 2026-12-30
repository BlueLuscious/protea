import type { DecimalRulesOptionsType } from "../types/decimal-rules-options.type.js";
import { DecimalValueValidator } from "./internal/decimal-value.validator.js";

/** @description Checks exact decimal text independently of an input instance or host. */
export class DecimalRules {
  /**
   * @description Checks whether a supplied value is exact decimal text within the selected scale and sign.
   * @param value - The decoded candidate.
   * @param options - Optional decimal restrictions.
   * @returns Whether the value satisfies the decimal rules.
   * @throws {TypeError} If the supplied options or a selector are invalid.
   */
  static accepts(value: unknown, options: DecimalRulesOptionsType = {}): boolean {
    return DecimalValueValidator.prepare(options)(value) !== undefined;
  }
}

Object.freeze(DecimalRules);

import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import { NumberRules } from "../../../number/rules/runtime/number-rules.js";
import type { NumberInputOptionsType } from "../../../number/types/number-input-options.type.js";
import { numberDomains } from "../../constants/number-domains.constant.js";
import { numberSigns } from "../../constants/number-signs.constant.js";
import type { NumberSignType } from "../../types/number-sign.type.js";

/** @description Resolves a numeric member's configuration into a value preparation rule. */
export class NumericInputValidator {
  /**
   * @description Captures the selectors for validating both the initial value and subsequent requests.
   * @param options - The caller-owned options.
   * @param name - The member's diagnostic name.
   * @param fixedSign - The sign restriction owned by the member, if present.
   * @returns The preparation rule, which also normalises signed zero.
   * @throws {TypeError} If the options shape or selectors are invalid.
   */
  static prepare(options: NumberInputOptionsType, name: string, fixedSign?: NumberSignType): (candidate: unknown) => number {
    OptionsValidator.requireNonArrayObject(options, `${name} options must be an object with an initial value.`);

    const { domain = numberDomains.finite, sign: requestedSign } = options;
    if (domain !== numberDomains.finite && domain !== numberDomains.safeInteger) {
      throw new TypeError(`${name} domain is invalid.`);
    }

    if (fixedSign !== undefined && requestedSign !== undefined) {
      throw new TypeError(`${name} uses a fixed sign restriction.`);
    }

    const sign = fixedSign ?? requestedSign;
    if (sign !== undefined && sign !== numberSigns.any && sign !== numberSigns.positive && sign !== numberSigns.nonNegative) {
      throw new TypeError(`${name} sign is invalid.`);
    }

    const integer = domain === numberDomains.safeInteger;
    return (candidate) => {
      if (typeof candidate !== "number") {
        throw new TypeError(`${name} value must be a number.`);
      }

      if (integer ? !NumberRules.isSafeInteger(candidate) : !NumberRules.isFinite(candidate)) {
        const expectation = integer ? "a safe integer" : "finite";
        throw new RangeError(`${name} value must be ${expectation}.`);
      }

      if (sign === numberSigns.positive && !NumberRules.isPositive(candidate)) {
        throw new RangeError(`${name} value must be greater than zero.`);
      }

      if (sign === numberSigns.nonNegative && !NumberRules.isNonNegative(candidate)) {
        throw new RangeError(`${name} value must be at least zero.`);
      }

      return candidate === 0 ? 0 : candidate;
    };
  }
}

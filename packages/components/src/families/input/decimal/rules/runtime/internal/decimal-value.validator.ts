import { OptionsValidator } from "../../../../../../shared/runtime/options.validator.js";
import { numberSigns } from "../../../../shared/constants/number-signs.constant.js";
import type { DecimalRulesOptionsType } from "../../types/decimal-rules-options.type.js";

/** @description Captures an exact decimal policy and prepares decimal text for confirmation. */
export class DecimalValueValidator {
  /** @description Captures the sign, whole digits and optional fractional digits of decimal text. */
  static readonly #decimal = /^(-?)(0|[1-9][0-9]*)(?:\.([0-9]+))?$/u;
  /** @description Detects a fractional digit that makes a zero whole part non-zero. */
  static readonly #nonZeroDigit = /[1-9]/u;

  /**
   * @description Captures the decimal constraints used to admit and normalise a value.
   * @param options - The caller-owned scale and sign options.
   * @returns A preparation rule that preserves digits and scale and removes the sign of zero.
   * @throws {TypeError} If the options are malformed or specify an invalid scale or sign.
   */
  static prepare(options: DecimalRulesOptionsType): (value: unknown) => string | undefined {
    OptionsValidator.requireNonArrayObject(options, "Decimal options must be an object.");

    const { scale, sign = numberSigns.any } = options;
    if (scale !== undefined && (!Number.isSafeInteger(scale) || scale < 0)) {
      throw new TypeError("Decimal scale must be a non-negative safe integer.");
    }

    if (sign !== numberSigns.any && sign !== numberSigns.positive && sign !== numberSigns.nonNegative) {
      throw new TypeError("Decimal sign is invalid.");
    }

    return (value) => {
      if (typeof value !== "string") {
        return undefined;
      }

      const parts = DecimalValueValidator.#decimal.exec(value);
      if (parts === null) {
        return undefined;
      }

      const [, prefix, whole, fraction = ""] = parts;
      if (scale !== undefined && fraction.length !== scale) {
        return undefined;
      }

      const negative = prefix === "-";
      const zero = whole === "0" && !DecimalValueValidator.#nonZeroDigit.test(fraction);
      if ((sign === numberSigns.positive && (negative || zero)) ||
        (sign === numberSigns.nonNegative && negative && !zero)) {
        return undefined;
      }

      return negative && zero ? value.slice(1) : value;
    };
  }
}

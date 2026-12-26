import type { TInputtableDenial } from "../../../../../capabilities/inputting/primary/types/internal/inputtable-denial.type.js";
import { capabilityRejectionReasons } from "../../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../../shared/constants/operation-result-statuses.constant.js";
import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import type { ColourInputOptionsType } from "../../types/colour-input-options.type.js";

/** @description Validates and prepares opaque sRGB colour values. */
export class ColourInputValidator {
  /** @description The exact six-digit RGB spelling, allowing either letter case. */
  static readonly #hexColour = /^#[0-9a-fA-F]{6}$/;
  /** @description The immutable rejection for a string outside the colour domain. */
  static readonly #denial: TInputtableDenial = Object.freeze({
    status: operationResultStatuses.rejected,
    reason: capabilityRejectionReasons.denied,
  });

  /**
   * @description Captures and prepares the required initial colour.
   * @param options - The caller-owned options.
   * @returns The canonical initial colour.
   * @throws {TypeError} If the options are invalid or the initial value is not a string.
   * @throws {RangeError} If the initial string lies outside the colour domain.
   */
  static initial(options: ColourInputOptionsType): string {
    OptionsValidator.requireNonArrayObject(options, "ColourInput options must be an object with an initial value.");

    const initial = ColourInputValidator.prepare(options.initialValue);
    if (typeof initial !== "string") {
      throw new RangeError("The initial ColourInput value must be a six-digit hexadecimal colour.");
    }

    return initial;
  }

  /**
   * @description Prepares a colour proposal for comparison and commitment.
   * @param candidate - The requested value.
   * @returns The lower-case hexadecimal colour or a domain refusal.
   * @throws {TypeError} If the candidate is not a primitive string.
   */
  static prepare(candidate: unknown): string | TInputtableDenial {
    if (typeof candidate !== "string") {
      throw new TypeError("ColourInput value must be a string.");
    }

    return ColourInputValidator.#hexColour.test(candidate)
      ? candidate.toLowerCase()
      : ColourInputValidator.#denial;
  }
}

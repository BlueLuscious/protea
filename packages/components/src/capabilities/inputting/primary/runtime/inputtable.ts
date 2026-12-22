import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { CapabilityLifetime } from "../../../shared/runtime/capability-lifetime.js";
import type { Inputtable as InputtableContract } from "../contracts/inputtable.contract.js";
import type { InputtableOptionsType } from "../types/inputtable-options.type.js";
import type { InputtableValueType } from "../types/inputtable-value.type.js";
import type { TInputtableDenial } from "../types/internal/inputtable-denial.type.js";
import { ConfirmedValue } from "./internal/confirmed-value.js";

/**
 * @description A confirmed value governed by a caller-supplied synchronous predicate.
 * @typeParam Value - The value domain admitted by the predicate.
 */
export class Inputtable<
  Value extends InputtableValueType,
> extends ConfirmedValue<Value, TInputtableDenial>
  implements InputtableContract<Value> {
  /**
   * @description Captures and validates the initial value and policy within a borrowed scope.
   * @param scope - The borrowed active scope.
   * @param options - Initial value and synchronous admission predicate.
   * @throws {TypeError} If the configuration or predicate result is invalid.
   * @throws {RangeError} If the predicate denies the initial value.
   */
  constructor(scope: ComponentScope, options: InputtableOptionsType<Value>) {
    const lifetime = new CapabilityLifetime(scope, "Inputting");

    OptionsValidator.requireNonArrayObject(options, "Inputting options must be an object.");

    const { initialValue, accepts } = options;
    if (typeof accepts !== "function") {
      throw new TypeError("An input admission predicate must be a function.");
    }

    if (!lifetime.isActive) {
      throw new Error("The component scope ended during Inputting setup.");
    }

    const value = Inputtable.#prepareValue(initialValue, accepts);

    if (!lifetime.isActive) {
      throw new Error("The component scope ended during Inputting setup.");
    }

    if (typeof value === "object") {
      throw new RangeError("The initial input value was denied.");
    }

    super(scope, lifetime, value, (candidate) => Inputtable.#prepareValue(candidate, accepts));
  }

  /**
   * @description Validates a primitive candidate against the captured admission predicate.
   * @typeParam Value - The value domain admitted by the predicate.
   * @param candidate - The candidate presented for confirmation.
   * @param accepts - The captured synchronous admission predicate.
   * @returns The admitted value or an expected denial.
   * @throws {TypeError} If the candidate or predicate result is invalid.
   */
  static #prepareValue<Value extends InputtableValueType>(
    candidate: unknown,
    accepts: InputtableOptionsType<Value>["accepts"],
  ): Value | TInputtableDenial {
    if (typeof candidate !== "string" && typeof candidate !== "number") {
      throw new TypeError("An input value must be a string or number.");
    }

    const accepted = accepts(candidate);
    if (typeof accepted !== "boolean") {
      throw new TypeError("An input admission predicate must return a boolean synchronously.");
    }

    if (!accepted) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
    }

    return candidate;
  }
}

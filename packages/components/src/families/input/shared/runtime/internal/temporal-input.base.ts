import { ComponentBase, type ComponentContext } from "@luscious-garden/protea-core";
import { ConfirmedValue } from "../../../../../capabilities/inputting/primary/runtime/internal/confirmed-value.js";
import type { TInputtableDenial } from "../../../../../capabilities/inputting/primary/types/internal/inputtable-denial.type.js";
import { CapabilityLifetime } from "../../../../../capabilities/shared/runtime/capability-lifetime.js";
import { capabilityRejectionReasons } from "../../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../../shared/constants/operation-result-statuses.constant.js";
import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import type { TemporalInputInstance } from "../../contracts/temporal-input-instance.contract.js";
import type { TemporalInputOptionsType } from "../../types/temporal-input-options.type.js";

/** @description Gives temporal members canonical confirmed state and a common observation lifecycle. */
export abstract class TemporalInputBase extends ComponentBase<TemporalInputOptionsType | undefined> implements TemporalInputInstance {
  /** @description The immutable rejection for a string outside the member's temporal domain. */
  static readonly #denial: TInputtableDenial = Object.freeze({
    status: operationResultStatuses.rejected,
    reason: capabilityRejectionReasons.denied,
  });
  /** @description The owned canonical value and observers on the Core scope. */
  readonly #confirmed: ConfirmedValue<string, TInputtableDenial>;

  /** @description Requests a temporal value or explicitly clears it. */
  readonly requestValue: TemporalInputInstance["requestValue"];

  /** @description Registers an independent observation of future confirmed changes. */
  readonly subscribeValueChange: TemporalInputInstance["subscribeValueChange"];

  /**
   * @description Captures and prepares the optional initial value before acquiring observation state.
   * @param context - The Core scope, identity and caller-supplied options.
   * @param name - The member name used in diagnostics.
   * @param normalise - The member's parser for a non-empty value.
   * @throws {TypeError} If options or the initial value have an invalid type.
   * @throws {RangeError} If the initial string is outside the temporal domain.
   */
  protected constructor(
    context: ComponentContext<TemporalInputOptionsType | undefined>,
    name: string,
    normalise: (value: string) => string | undefined,
  ) {
    super(context);

    const { scope, options } = context;
    if (options !== undefined) {
      OptionsValidator.requireNonArrayObject(options, `${name} options must be an object.`);
    }

    const prepare = (candidate: unknown): string | TInputtableDenial => {
      if (typeof candidate !== "string") {
        throw new TypeError(`${name} value must be a string.`);
      }

      if (candidate === "") {
        return candidate;
      }

      return normalise(candidate) ?? TemporalInputBase.#denial;
    };

    const requested = options?.initialValue;
    const initial = prepare(requested === undefined ? "" : requested);
    if (typeof initial !== "string") {
      throw new RangeError(`The initial ${name} value is invalid.`);
    }

    const lifetime = new CapabilityLifetime(scope, name);
    this.#confirmed = new ConfirmedValue<string, TInputtableDenial>(scope, lifetime, initial, prepare);
    this.requestValue = this.#confirmed.requestValue.bind(this.#confirmed);
    this.subscribeValueChange = this.#confirmed.subscribeValueChange.bind(this.#confirmed);
  }

  /**
   * @description Reads the last confirmed canonical value.
   * @returns The canonical value or an empty string, retained after finalisation.
   */
  get value(): string {
    return this.#confirmed.value;
  }
}

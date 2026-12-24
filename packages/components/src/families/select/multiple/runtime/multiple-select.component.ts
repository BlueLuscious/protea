import { ComponentBase, componentLifecycleStates, type ComponentContext, type ComponentIdentity, type ComponentScope } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { SelectOption } from "../../shared/contracts/select-option.contract.js";
import { SelectCatalogue } from "../../shared/runtime/select-catalogue.js";
import { multipleSelectResultStatuses } from "../constants/multiple-select-result-statuses.constant.js";
import type { MultipleSelectInstance } from "../contracts/multiple-select-instance.contract.js";
import type { MultipleSelectChangeType } from "../types/multiple-select-change.type.js";
import type { MultipleSelectOptionsType } from "../types/multiple-select-options.type.js";
import type { MultipleSelectResultType } from "../types/multiple-select-result.type.js";

/** @description Owns one bounded set of selected values and its synchronous observations. */
export class MultipleSelectComponent extends ComponentBase<MultipleSelectOptionsType> implements MultipleSelectInstance {
  /** @description The shared logical identity of MultipleSelect instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "multiple-select" });
  /** @description The Core scope that bounds requests and observations. */
  readonly #scope: ComponentScope;
  /** @description The captured option catalogue used to validate and order selection. */
  readonly #catalogue: SelectCatalogue;
  /** @description Independent observers of committed selection changes. */
  readonly #listeners: ObservationListeners<[MultipleSelectChangeType]>;
  /** @description Effective frozen selection in catalogue order. */
  #selectedValues: readonly string[];
  /** @description Whether a request occupies the selection during validation or delivery. */
  #busy = false;

  /**
   * @description Captures the catalogue and establishes initial selection before observation.
   * @param context - The independent scope, fixed options and optional initial selected values.
   */
  constructor(context: ComponentContext<MultipleSelectOptionsType>) {
    super(context);

    const { scope, options } = context;
    OptionsValidator.requireNonArrayObject(options, "MultipleSelect options must be an object.");

    this.#scope = scope;
    this.#catalogue = new SelectCatalogue(options.options);
    this.#selectedValues = "initialSelectedValues" in options
      ? this.#catalogue.createSnapshot(this.#readSelection(options.initialSelectedValues))
      : Object.freeze([]);

    this.#listeners = new ObservationListeners(() => this.#scope.lifecycle === componentLifecycleStates.active);
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the captured option catalogue.
   * @returns Frozen options in catalogue order.
   */
  get options(): readonly SelectOption[] {
    return this.#catalogue.options;
  }

  /**
   * @description Reads the effective selection.
   * @returns The frozen selection retained through finalisation.
   */
  get selectedValues(): readonly string[] {
    return this.#selectedValues;
  }

  /**
   * @description Validates and replaces the entire selected set in one synchronous commitment.
   * @remarks The request occupies the instance before reading caller-owned input. Finalisation
   * during validation prevents commitment. Observer failure preserves a committed selection.
   * @param nextValues - The requested membership.
   * @returns The normal selection request outcome.
   */
  readonly requestSelection = (nextValues: readonly string[]): MultipleSelectResultType => {
    if (this.#scope.lifecycle !== componentLifecycleStates.active) {
      return { status: multipleSelectResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: multipleSelectResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    this.#busy = true;
    try {
      const requested = this.#readSelection(nextValues);
      if (this.#scope.lifecycle !== componentLifecycleStates.active) {
        return { status: multipleSelectResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
      }

      const previous = this.#selectedValues;
      if (previous.length === requested.size && previous.every((value) => requested.has(value))) {
        return { status: multipleSelectResultStatuses.unchanged };
      }

      if (this.#addsDisabledValue(requested, previous)) {
        return { status: multipleSelectResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
      }

      const current = this.#catalogue.createSnapshot(requested);
      this.#selectedValues = current;
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: multipleSelectResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  };

  /**
   * @description Registers an independent observer without replay.
   * @param listener - Observer of future committed selection changes.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeSelectionChange = (listener: (change: MultipleSelectChangeType) => void): CapabilityUnsubscribeType => {
    return this.#listeners.subscribe(listener);
  };

  /**
   * @description Copies requested or initial membership after validating each array position.
   * @param input - Borrowed selected values.
   * @returns The validated set of option values.
   * @throws {TypeError} If the selection is malformed or repeats a value.
   * @throws {RangeError} If a value is outside the captured catalogue.
   */
  #readSelection(input: unknown): ReadonlySet<string> {
    if (!Array.isArray(input)) {
      throw new TypeError("MultipleSelect selection must be an array of option values.");
    }

    const values: readonly unknown[] = input;
    const length = values.length;
    if (!Number.isSafeInteger(length) || length < 0) {
      throw new TypeError("MultipleSelect selection must have a valid array length.");
    }

    const selected = new Set<string>();
    for (let index = 0; index < length; index++) {
      const value = values[index];
      if (typeof value !== "string" || value.length === 0 || selected.has(value)) {
        throw new TypeError("MultipleSelect selection values must be distinct non-empty strings.");
      }

      if (this.#catalogue.getOption(value) === undefined) {
        throw new RangeError("The selection value is outside the MultipleSelect option catalogue.");
      }

      selected.add(value);
    }

    return selected;
  }

  /**
   * @description Checks availability only for values added by the request.
   * @param requested - Validated target membership.
   * @param previous - The previous catalogue-ordered selection.
   * @returns Whether the target introduces a disabled value.
   */
  #addsDisabledValue(requested: ReadonlySet<string>, previous: readonly string[]): boolean {
    let previousMembership: ReadonlySet<string> | undefined;
    for (const value of requested) {
      if (this.#catalogue.getOption(value)?.disabled) {
        previousMembership ??= new Set(previous);
        if (!previousMembership.has(value)) {
          return true;
        }
      }
    }

    return false;
  }
}

Object.freeze(MultipleSelectComponent);

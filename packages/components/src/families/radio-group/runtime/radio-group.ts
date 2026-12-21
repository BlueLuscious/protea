import { Component, ComponentBase, componentLifecycleStates, type ComponentContext, type ComponentIdentity, type ComponentScope } from "@luscious-garden/protea-core";
import type { RadioGroupInstance } from "../contracts/radio-group-instance.contract.js";
import { capabilityRejectionReasons } from "../../../shared/constants/capability-rejection-reasons.constant.js";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../shared/types/capability-unsubscribe.type.js";
import { radioGroupResultStatuses } from "../constants/radio-group-result-statuses.constant.js";
import type { RadioChoice } from "../contracts/radio-choice.contract.js";
import type { RadioGroupChangeType } from "../types/radio-group-change.type.js";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
import type { RadioGroupResultType } from "../types/radio-group-result.type.js";

/** @description Owns one optional selection over a fixed ordered set of choices. */
export class RadioGroup extends ComponentBase<RadioGroupOptionsType> implements RadioGroupInstance {
  /** @description The shared logical identity of RadioGroup instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "radio-group" });

  /**
   * @description Creates an independent RadioGroup instance with its own scope.
   * @param options - The ordered choices and optional initial selection.
   * @returns A new RadioGroup whose caller owns disposal.
   */
  static readonly create = (options: RadioGroupOptionsType): RadioGroup => {
    return Component.create(RadioGroup, options);
  };

  /** @description The frozen ordered choice records captured from configuration. */
  readonly #choices: readonly RadioChoice[];
  /** @description The instance scope for lifetime checks and observation cleanup. */
  readonly #scope: ComponentScope;
  /** @description Independent observers of committed selection changes. */
  readonly #listeners: ObservationListeners<[RadioGroupChangeType]>;
  /** @description The committed key, with null representing an empty group. */
  #selectedKey: string | null = null;
  /** @description Whether a request occupies the group during synchronous delivery. */
  #busy = false;

  /**
   * @description Captures choices and establishes any initial selection before observations.
   * @param context - The instance scope, choices and optional initial selection.
   */
  constructor(context: ComponentContext<RadioGroupOptionsType>) {
    super(context);

    const { scope, options } = context;
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("RadioGroup options must be an object.");
    }

    this.#choices = this.#captureChoices(options.choices);
    if ("initialSelectedKey" in options) {
      const initialChoice = this.#requireChoice(options.initialSelectedKey);
      if (initialChoice.disabled) {
        throw new RangeError("The initial radio choice must be enabled.");
      }

      this.#selectedKey = initialChoice.key;
    }

    this.#scope = scope;
    this.#listeners = new ObservationListeners(() => this.#scope.lifecycle === componentLifecycleStates.active);
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the captured choice records.
   * @returns The frozen ordered choices.
   */
  get choices(): readonly RadioChoice[] {
    return this.#choices;
  }

  /**
   * @description Reads the committed group selection.
   * @returns The last selected key, or null for an empty group, including after finalisation.
   */
  get selectedKey(): string | null {
    return this.#selectedKey;
  }

  /**
   * @description Commits a differing enabled choice and delivers its selection change.
   * @remarks Observer failure preserves the committed key. Occupation ends on exit.
   * @param key - The exact key of the requested choice.
   * @returns The normal selection request outcome.
   */
  readonly requestSelection = (key: string): RadioGroupResultType => {
    if (this.#scope.lifecycle !== componentLifecycleStates.active) {
      return { status: radioGroupResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: radioGroupResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const target = this.#requireChoice(key);
    if (target.key === this.#selectedKey) {
      return { status: radioGroupResultStatuses.unchanged };
    }

    if (target.disabled) {
      return { status: radioGroupResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
    }

    const change = Object.freeze({ previous: this.#selectedKey, current: target.key });
    this.#selectedKey = target.key;
    this.#busy = true;

    try {
      this.#listeners.deliver(change);

      return { status: radioGroupResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  };

  /**
   * @description Registers an independent observer without replay.
   * @param listener - Observer of future committed selection changes.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeSelectionChange = (listener: (change: RadioGroupChangeType) => void): CapabilityUnsubscribeType => {
    return this.#listeners.subscribe(listener);
  };

  /**
   * @description Captures ordered choices and validates their keys and optional availability flags.
   * @param input - The supplied choices list.
   * @returns A frozen array of frozen choice records.
   * @throws {TypeError} If the list is invalid, yields no records or contains invalid choices.
   */
  #captureChoices(input: unknown): readonly RadioChoice[] {
    if (!Array.isArray(input) || input.length === 0) {
      throw new TypeError("RadioGroup requires a non-empty list of choices.");
    }

    const records: readonly unknown[] = input;
    const keys = new Set<string>();
    const choices: RadioChoice[] = [];

    for (const record of records) {
      if (record === null || typeof record !== "object" || Array.isArray(record) || !("key" in record)) {
        throw new TypeError("A radio choice requires a key.");
      }

      const { key } = record;
      if (typeof key !== "string" || key.length === 0 || keys.has(key)) {
        throw new TypeError("Radio choice keys must be unique non-empty strings.");
      }

      if ("disabled" in record) {
        const { disabled } = record;
        if (typeof disabled !== "boolean") {
          throw new TypeError("A radio choice's disabled flag must be a boolean.");
        }

        choices.push(Object.freeze({ key, disabled }));
      } else {
        choices.push(Object.freeze({ key }));
      }

      keys.add(key);
    }

    if (choices.length === 0) {
      throw new TypeError("The RadioGroup array must yield at least one choice.");
    }

    return Object.freeze(choices);
  }

  /**
   * @description Resolves an exact key against the captured choices.
   * @param key - The initial or requested choice key.
   * @returns The matching captured choice.
   * @throws {TypeError} If the key is malformed.
   * @throws {RangeError} If the key is outside the captured choices.
   */
  #requireChoice(key: unknown): RadioChoice {
    if (typeof key !== "string" || key.length === 0) {
      throw new TypeError("A radio choice key must be a non-empty string.");
    }

    const choice = this.#choices.find((candidate) => candidate.key === key);
    if (choice === undefined) {
      throw new RangeError("The radio choice key is outside the captured set.");
    }

    return choice;
  }
}

Object.freeze(RadioGroup);

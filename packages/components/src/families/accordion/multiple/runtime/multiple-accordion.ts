import { Component, ComponentBase, componentLifecycleStates, type ComponentContext, type ComponentIdentity, type ComponentScope } from "@luscious-garden/protea-core";
import type { MultipleAccordionInstance } from "../contracts/multiple-accordion-instance.contract.js";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { MultipleAccordionChangeType } from "../types/multiple-accordion-change.type.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { MultipleAccordionResultType } from "../types/multiple-accordion-result.type.js";

/** @description A MultipleAccordion with fixed membership and independently open sections. */
export class MultipleAccordion extends ComponentBase<MultipleAccordionOptionsType> implements MultipleAccordionInstance {
  /** @description The shared logical identity of MultipleAccordion instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "multiple-accordion" });

  /**
   * @description Creates an active multiple Accordion instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Required section keys and optional initial open keys.
   * @returns A new multiple Accordion instance whose caller owns disposal.
   */
  static readonly create = (options: MultipleAccordionOptionsType): MultipleAccordion => {
    return Component.create(MultipleAccordion, options);

  };

  /** @description The captured ordered section keys. */
  readonly #sectionKeys: readonly string[];
  /** @description The Core scope for lifetime checks and observation cleanup. */
  readonly #scope: ComponentScope;
  /** @description Independent registrations for committed opening changes. */
  readonly #listeners: ObservationListeners<[MultipleAccordionChangeType]>;
  /** @description The current frozen snapshot in section order. */
  #openKeys: readonly string[];
  /** @description Whether the group is delivering a committed change. */
  #busy = false;

  /**
   * @description Captures fixed membership and initial opening before registering cleanup.
   * @param context - The instance scope, section keys and initial opening configuration.
   */
  constructor(context: ComponentContext<MultipleAccordionOptionsType>) {
    super(context);

    const { scope, options } = context;
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("Multiple Accordion options must be an object.");
    }

    const sections = this.#captureKeys(options.sectionKeys, "sectionKeys");
    if (sections.size === 0) {
      throw new TypeError("Multiple Accordion requires at least one section key.");
    }

    const initial = "initialOpenKeys" in options
      ? this.#captureKeys(options.initialOpenKeys, "initialOpenKeys")
      : new Set<string>();

    for (const key of initial) {
      if (!sections.has(key)) {
        throw new RangeError("An initial open key is outside the captured sections.");
      }
    }

    this.#sectionKeys = Object.freeze([...sections]);
    this.#openKeys = this.#snapshot(initial);
    this.#scope = scope;

    this.#listeners = new ObservationListeners(() => this.#scope.lifecycle === componentLifecycleStates.active);
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the captured section keys.
   * @returns The frozen ordered section keys.
   */
  get sectionKeys(): readonly string[] {
    return this.#sectionKeys;
  }

  /**
   * @description Reads the last committed open membership, including after finalisation.
   * @returns The frozen open keys in captured section order.
   */
  get openKeys(): readonly string[] {
    return this.#openKeys;
  }

  /**
   * @description Commits one differing section state before delivering its change.
   * @remarks Requests are occupied during delivery. Observer failure preserves the commitment.
   * @param sectionKey - The exact key of the requested section.
   * @param open - The requested state of that section.
   * @returns A changed, unchanged or rejected result.
   */
  readonly requestOpen = (sectionKey: string, open: boolean): MultipleAccordionResultType => {
    if (this.#scope.lifecycle !== componentLifecycleStates.active) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    if (typeof sectionKey !== "string" || sectionKey.length === 0) {
      throw new TypeError("A section key must be a non-empty string.");
    }
    if (!this.#sectionKeys.includes(sectionKey)) {
      throw new RangeError("The key is outside the captured sections.");
    }

    if (typeof open !== "boolean") {
      throw new TypeError("The requested opening state must be a boolean.");
    }

    const previous = this.#openKeys;
    if (open === previous.includes(sectionKey)) {
      return { status: operationResultStatuses.unchanged };
    }

    const next = new Set(previous);
    if (open) {
      next.add(sectionKey);
    } else {
      next.delete(sectionKey);
    }

    const current = this.#snapshot(next);
    this.#openKeys = current;
    this.#busy = true;

    try {
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: operationResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  };

  /**
   * @description Registers an independent observer without replay.
   * @param listener - The observer of future opening changes.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeOpenChange = (listener: (change: MultipleAccordionChangeType) => void): CapabilityUnsubscribeType => {
    return this.#listeners.subscribe(listener);
  };

  /**
   * @description Copies a dense array of distinct keys in input order.
   * @param input - The borrowed input array to validate.
   * @param field - The name of the option being validated.
   * @returns The captured keys.
   */
  #captureKeys(input: unknown, field: string): Set<string> {
    if (!Array.isArray(input)) {
      throw new TypeError(`Multiple Accordion requires an array for ${field}.`);
    }

    const values: readonly unknown[] = input;
    const keys = new Set<string>();
    const length = values.length;

    for (let index = 0; index < length; index += 1) {
      if (!Object.hasOwn(values, index)) {
        throw new TypeError(`${field} must contain a key at every position.`);
      }

      const key = values[index];
      if (typeof key !== "string" || key.length === 0 || keys.has(key)) {
        throw new TypeError(`${field} must contain distinct non-empty section keys.`);
      }

      keys.add(key);
    }

    return keys;
  }

  /**
   * @description Projects open membership in captured section order.
   * @param keys - The effective open membership for this snapshot.
   * @returns A fresh frozen array of open keys.
   */
  #snapshot(keys: ReadonlySet<string>): readonly string[] {
    return Object.freeze(this.#sectionKeys.filter((key) => keys.has(key)));
  }
}

Object.freeze(MultipleAccordion);

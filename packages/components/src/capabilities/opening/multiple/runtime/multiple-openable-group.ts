import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { ComponentScope } from "@luscious-garden/protea-core";
import { CapabilityLifetime } from "../../../shared/runtime/capability-lifetime.js";
import type { MultipleOpenableGroup as MultipleOpenableGroupContract } from "../contracts/multiple-openable-group.contract.js";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import type { MultipleOpenableGroupChangeType } from "../types/multiple-openable-group-change.type.js";
import type { MultipleOpenableGroupOptionsType } from "../types/multiple-openable-group-options.type.js";
import type { MultipleOpenableGroupResultType } from "../types/multiple-openable-group-result.type.js";

/** @description Owns independently open members within fixed captured membership on a borrowed scope. */
export class MultipleOpenableGroup implements MultipleOpenableGroupContract {
  /** @description The captured ordered member keys. */
  readonly #memberKeys: readonly string[];
  /** @description The capability eligibility within the borrowed scope. */
  readonly #lifetime: CapabilityLifetime;
  /** @description Independent registrations for committed opening changes. */
  readonly #listeners: ObservationListeners<[MultipleOpenableGroupChangeType]>;
  /** @description The current frozen snapshot in member order. */
  #openKeys: readonly string[];
  /** @description Whether the group is delivering a committed change. */
  #busy = false;

  /**
   * @description Captures fixed membership and initial opening before registering cleanup.
   * @param scope - The active borrowed scope.
   * @param options - Fixed membership and initial opening.
   */
  constructor(scope: ComponentScope, options: MultipleOpenableGroupOptionsType) {
    this.#lifetime = new CapabilityLifetime(scope, "MultipleOpening");

    OptionsValidator.requireNonArrayObject(options, "MultipleOpening options must be an object.");

    const members = this.#captureKeys(options.memberKeys, "memberKeys");
    if (members.size === 0) {
      throw new TypeError("MultipleOpening requires at least one member key.");
    }

    const initial = "initialOpenKeys" in options
      ? this.#captureKeys(options.initialOpenKeys, "initialOpenKeys")
      : new Set<string>();

    for (const key of initial) {
      if (!members.has(key)) {
        throw new RangeError("An initial open key is outside the captured members.");
      }
    }

    this.#memberKeys = Object.freeze([...members]);
    this.#openKeys = this.#snapshot(initial);
    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);

    try {
      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error("The multiple opening owner ended during setup.");
      }
    } catch (error) {
      this.#release();

      throw error;
    }
  }

  /**
   * @description Reads the captured member keys.
   * @returns The frozen ordered member keys.
   */
  get memberKeys(): readonly string[] {
    return this.#memberKeys;
  }

  /**
   * @description Reads the last committed open membership, including after finalisation.
   * @returns The frozen open keys in captured member order.
   */
  get openKeys(): readonly string[] {
    return this.#openKeys;
  }

  /**
   * @description Commits one differing member state before delivering its change.
   * @remarks Requests are occupied during delivery. Observer failure preserves the commitment.
   * @param memberKey - The exact key of the requested member.
   * @param open - The requested state of that member.
   * @returns A changed, unchanged or rejected result.
   */
  requestOpen(memberKey: string, open: boolean): MultipleOpenableGroupResultType {
    if (!this.#lifetime.isActive) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    if (typeof memberKey !== "string" || memberKey.length === 0) {
      throw new TypeError("A member key must be a non-empty string.");
    }
    if (!this.#memberKeys.includes(memberKey)) {
      throw new RangeError("The key is outside the captured members.");
    }

    if (typeof open !== "boolean") {
      throw new TypeError("The requested opening state must be a boolean.");
    }

    const previous = this.#openKeys;
    if (open === previous.includes(memberKey)) {
      return { status: operationResultStatuses.unchanged };
    }

    const next = new Set(previous);
    if (open) {
      next.add(memberKey);
    } else {
      next.delete(memberKey);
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
  }

  /**
   * @description Registers an independent observer without replay.
   * @param listener - The observer of future opening changes.
   * @returns An idempotent release for this registration.
   */
  subscribeOpenChange(listener: (change: MultipleOpenableGroupChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Copies a dense array of distinct keys in input order.
   * @param input - The borrowed input array to validate.
   * @param field - The name of the option being validated.
   * @returns The captured keys.
   */
  #captureKeys(input: unknown, field: string): Set<string> {
    if (!Array.isArray(input)) {
      throw new TypeError(`MultipleOpening requires an array for ${field}.`);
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
        throw new TypeError(`${field} must contain distinct non-empty member keys.`);
      }

      keys.add(key);
    }

    return keys;
  }

  /**
   * @description Projects open membership in captured member order.
   * @param keys - The effective open membership for this snapshot.
   * @returns A fresh frozen array of open keys.
   */
  #snapshot(keys: ReadonlySet<string>): readonly string[] {
    return Object.freeze(this.#memberKeys.filter((key) => keys.has(key)));
  }

  /**
   * @description Invalidates the group and clears observations.
   * @returns No value.
   */
  #release(): void {
    this.#lifetime.invalidate();
    this.#listeners.clear();
  }
}


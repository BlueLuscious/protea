import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { ComponentScope } from "@luscious-garden/protea-core";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { CapabilityLifetime } from "../../../shared/runtime/capability-lifetime.js";
import type { CapabilityUnsubscribeType } from "../../../../shared/types/capability-unsubscribe.type.js";
import { exclusiveOpenableGroupResultStatuses } from "../constants/exclusive-openable-group-result-statuses.constant.js";
import type { ExclusiveOpenableGroup as ExclusiveOpenableGroupContract } from "../contracts/exclusive-openable-group.contract.js";
import type { ExclusiveOpenableGroupChangeType } from "../types/exclusive-openable-group-change.type.js";
import type { ExclusiveOpenableGroupOptionsType } from "../types/exclusive-openable-group-options.type.js";
import type { ExclusiveOpenableGroupResultType } from "../types/exclusive-openable-group-result.type.js";

/** @description Owns and observes one open key or none within captured membership. */
export class ExclusiveOpenableGroup implements ExclusiveOpenableGroupContract {
  /** @description The capability's eligibility within its borrowed scope. */
  readonly #lifetime: CapabilityLifetime;
  /** @description The fixed ordered membership. */
  readonly #memberKeys: readonly string[];
  /** @description Independent registrations for group changes. */
  readonly #listeners: ObservationListeners<[ExclusiveOpenableGroupChangeType]>;
  /** @description The last committed open member, or null. */
  #openKey: string | null;
  /** @description Whether this group is delivering a committed change. */
  #busy = false;

  /**
   * @description Captures the member keys and initial opening, then registers cleanup.
   * @param scope - An active lifetime and cleanup owner.
   * @param options - The membership and optional initial open member.
   */
  constructor(scope: ComponentScope, options: ExclusiveOpenableGroupOptionsType) {
    this.#lifetime = new CapabilityLifetime(scope, "ExclusiveOpening");

    OptionsValidator.requireNonArrayObject(options, "ExclusiveOpening options must be an object.");

    this.#memberKeys = this.#captureKeys(options.memberKeys);
    this.#openKey = "initialOpenKey" in options ? this.#requireMember(options.initialOpenKey) : null;
    this.#listeners = new ObservationListeners(() => this.#lifetime.isActive);

    try {
      scope.addCleanup(() => this.#release());

      if (!this.#lifetime.isActive) {
        throw new Error("The exclusive opening owner ended during setup.");
      }
    } catch (error) {
      this.#release();

      throw error;
    }
  }

  /**
   * @description Reads the captured keys, including after finalisation.
   * @returns The frozen ordered keys.
   */
  get memberKeys(): readonly string[] {
    return this.#memberKeys;
  }

  /**
   * @description Reads the last committed open key, including after finalisation.
   * @returns A member key or null.
   */
  get openKey(): string | null {
    return this.#openKey;
  }

  /**
   * @description Commits a differing member state and delivers one group change.
   * @param key - The exact key of the requested member.
   * @param open - The target opening state for that member.
   * @returns A changed, unchanged or rejected outcome.
   */
  requestOpen(key: string, open: boolean): ExclusiveOpenableGroupResultType {
    if (!this.#lifetime.isActive) {
      return { status: exclusiveOpenableGroupResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }

    if (this.#busy) {
      return { status: exclusiveOpenableGroupResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    const member = this.#requireMember(key);

    if (typeof open !== "boolean") {
      throw new TypeError("The requested opening state must be a boolean.");
    }

    const previous = this.#openKey;

    if (open === (previous === member)) {
      return { status: exclusiveOpenableGroupResultStatuses.unchanged };
    }

    const current = open ? member : null;
    this.#openKey = current;
    this.#busy = true;

    try {
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: exclusiveOpenableGroupResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  }

  /**
   * @description Registers an independent observer of later opening changes.
   * @param listener - A borrowed synchronous observer.
   * @returns An idempotent release for this registration.
   */
  subscribeOpenChange(listener: (change: ExclusiveOpenableGroupChangeType) => void): CapabilityUnsubscribeType {
    return this.#listeners.subscribe(listener);
  }

  /**
   * @description Captures the ordered member keys without adopting the input array.
   * @param input - The supplied key list.
   * @returns The frozen non-empty list of unique keys.
   */
  #captureKeys(input: unknown): readonly string[] {
    if (!Array.isArray(input)) {
      throw new TypeError("ExclusiveOpening requires an array of member keys.");
    }

    const candidates: readonly unknown[] = input;
    const keys = new Set<string>();

    for (const key of candidates) {
      if (typeof key !== "string" || key.length === 0 || keys.has(key)) {
        throw new TypeError("Member keys must be distinct non-empty strings.");
      }

      keys.add(key);
    }

    if (keys.size === 0) {
      throw new TypeError("ExclusiveOpening requires at least one member key.");
    }

    return Object.freeze([...keys]);
  }

  /**
   * @description Resolves an exact member key.
   * @param key - The supplied key.
   * @returns The matching member key.
   */
  #requireMember(key: unknown): string {
    if (typeof key !== "string" || key.length === 0) {
      throw new TypeError("A member key must be a non-empty string.");
    }

    if (!this.#memberKeys.includes(key)) {
      throw new RangeError("The key is outside the captured group.");
    }

    return key;
  }

  /**
   * @description Invalidates the group and retires its registrations.
   * @returns No value.
   */
  #release(): void {
    this.#lifetime.invalidate();
    this.#listeners.clear();
  }
}

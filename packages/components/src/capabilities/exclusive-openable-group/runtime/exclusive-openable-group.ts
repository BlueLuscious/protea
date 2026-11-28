import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";
import { ObservationListeners } from "../../../shared/runtime/observation-listeners.js";
import { capabilityRejectionReasons } from "../../shared/constants/capability-rejection-reasons.constant.js";
import type { CapabilityUnsubscribeType } from "../../shared/types/capability-unsubscribe.type.js";
import { exclusiveOpenableGroupResultStatuses } from "../constants/exclusive-openable-group-result-statuses.constant.js";
import type { ExclusiveOpenableGroup as ExclusiveOpenableGroupContract } from "../contracts/exclusive-openable-group.contract.js";
import type { ExclusiveOpenableGroupChangeType } from "../types/exclusive-openable-group-change.type.js";
import type { ExclusiveOpenableGroupOptionsType } from "../types/exclusive-openable-group-options.type.js";
import type { ExclusiveOpenableGroupResultType } from "../types/exclusive-openable-group-result.type.js";

/** @description Owns and observes one open key or none within captured membership. */
export class ExclusiveOpenableGroup implements ExclusiveOpenableGroupContract {
  /** @description The borrowed lifetime and cleanup owner. */
  readonly #scope: ComponentScope;
  /** @description The fixed ordered membership. */
  readonly #memberKeys: readonly string[];
  /** @description Independent registrations for group changes. */
  readonly #listeners: ObservationListeners<[ExclusiveOpenableGroupChangeType]>;
  /** @description The last committed open member, or null. */
  #openKey: string | null;
  /** @description Whether this capability can still accept work. */
  #alive = true;
  /** @description Whether this group is delivering a committed change. */
  #busy = false;

  /**
   * @description Captures the member keys and initial opening, then registers cleanup.
   * @param scope - An active lifetime and cleanup owner.
   * @param options - The membership and optional initial open member.
   */
  constructor(scope: ComponentScope, options: ExclusiveOpenableGroupOptionsType) {
    if (scope === null || (typeof scope !== "object" && typeof scope !== "function") ||
      scope.lifecycle !== componentLifecycleStates.active || typeof scope.addCleanup !== "function") {
      throw new TypeError("ExclusiveOpening requires an active component scope.");
    }
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("ExclusiveOpening options must be an object.");
    }

    this.#memberKeys = this.#captureKeys(options.memberKeys);
    this.#openKey = "initialOpenKey" in options ? this.#requireMember(options.initialOpenKey) : null;
    this.#scope = scope;
    this.#listeners = new ObservationListeners(() => this.#isActive());
    try {
      scope.addCleanup(() => this.#release());
      if (!this.#isActive()) {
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
    if (!this.#isActive()) {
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
   * @description Checks whether the group can accept requests and deliver changes.
   * @returns Whether the group and its borrowed scope are active.
   */
  #isActive(): boolean {
    return this.#alive && this.#scope.lifecycle === componentLifecycleStates.active;
  }

  /**
   * @description Invalidates the group and retires its registrations.
   * @returns No value.
   */
  #release(): void {
    this.#alive = false;
    this.#listeners.clear();
  }
}

import { componentLifecycleStates, type ComponentScope } from "@luscious-garden/protea-core";

/** @description Tracks one capability's eligibility within a borrowed component scope. */
export class CapabilityLifetime {
  /** @description The borrowed scope whose owner controls finalisation. */
  readonly #scope: ComponentScope;
  /** @description Whether this capability has made its retained work inert. */
  #invalidated = false;

  /**
   * @description Validates and retains the active cleanup owner.
   * @param scope - The borrowed component scope.
   * @param capabilityName - The factory name used in the scope diagnostic.
   */
  constructor(scope: ComponentScope, capabilityName: string) {
    if (
      scope === null ||
      (typeof scope !== "object" && typeof scope !== "function") ||
      scope.lifecycle !== componentLifecycleStates.active ||
      typeof scope.addCleanup !== "function"
    ) {
      throw new TypeError(`${capabilityName} requires an active component scope.`);
    }

    this.#scope = scope;
  }

  /**
   * @description Checks the local flag and the scope's current lifecycle.
   * @returns Whether the capability can still accept work.
   */
  get isActive(): boolean {
    return !this.#invalidated && this.#scope.lifecycle === componentLifecycleStates.active;
  }

  /**
   * @description Marks this capability's work as inert before its owner releases resources.
   * @remarks Local invalidation can succeed after the borrowed scope becomes terminal.
   * @returns Whether this call invalidated the capability for the first time.
   */
  invalidate(): boolean {
    if (this.#invalidated) {
      return false;
    }

    this.#invalidated = true;

    return true;
  }
}

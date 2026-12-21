import type { ComponentLifecycleType } from "../types/component-lifecycle.type.js";

/**
 * @description The lifetime contract shared by component instances and scopes.
 * @remarks Identity is the object reference. See
 * [Lifetime](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/core/lifetime/index.md).
 */
export interface ComponentLifetime {
  /**
   * @description The lifecycle state, readable after finalisation.
   */
  readonly lifecycle: ComponentLifecycleType;

  /**
   * @description Synchronously ends the lifetime and attempts every owned release.
   * @remarks Becomes terminal before release callbacks; borrowed lifetimes are preserved.
   * Repeated or reentrant calls return normally without waiting or retrying.
   * Release failures are thrown opaquely after all attempts.
   * @returns No value.
   */
  readonly dispose: () => void;
}

import type { ComponentScope } from "../../lifetime/contracts/component-scope.contract.js";
import type { ComponentLifecycleType } from "../../lifetime/types/component-lifecycle.type.js";
import type { ComponentContext } from "../contracts/component-context.contract.js";
import type { ComponentIdentity } from "../contracts/component-identity.contract.js";
import type { ComponentInstance } from "../contracts/component-instance.contract.js";

/**
 * @description Reusable identity and lifetime implementation for component classes.
 * @typeParam Options - The configuration accepted by the concrete component.
 */
export abstract class ComponentBase<Options = void> implements ComponentInstance {
  /** @description The class identity captured for this instance. */
  readonly #identity: ComponentIdentity;
  /** @description The instance's independent lifetime owner. */
  readonly #scope: ComponentScope;

  /**
   * @description Captures the identity and scope supplied by component construction.
   * @param context - The construction context for this instance.
   */
  constructor(context: ComponentContext<Options>) {
    this.#identity = context.identity;
    this.#scope = context.scope;
  }

  /**
   * @description Reads the component's shared logical identity.
   * @returns The captured frozen identity.
   */
  get identity(): ComponentIdentity {
    return this.#identity;
  }

  /**
   * @description Reads the instance's current scope lifecycle.
   * @returns The active or disposed state.
   */
  get lifecycle(): ComponentLifecycleType {
    return this.#scope.lifecycle;
  }

  /**
   * @description Exposes the scope's detached disposal operation.
   * @returns The operation that finalises the owned lifetime.
   */
  get dispose(): () => void {
    return this.#scope.dispose;
  }
}

Object.freeze(ComponentBase.prototype);

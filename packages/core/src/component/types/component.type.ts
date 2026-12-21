import type { ComponentContext } from "../contracts/component-context.contract.js";
import type { ComponentIdentity } from "../contracts/component-identity.contract.js";
import type { ComponentInstance } from "../contracts/component-instance.contract.js";

/**
 * @description A component constructor with its own logical identity.
 * @remarks The default options type accommodates a general constructor reference.
 * @typeParam Options - The options accepted by the constructor.
 * @typeParam Instance - The component instance returned by the constructor.
 */
export type ComponentType<Options = never, Instance extends ComponentInstance = ComponentInstance> = {
  /** @description The component class's own logical identity. */
  readonly identity: ComponentIdentity;

  /**
   * @description Constructs the concrete component on its supplied lifetime.
   * @param context - Identity, scope and creation options.
   * @returns The concrete component instance.
   */
  new (context: ComponentContext<Options>): Instance;
};

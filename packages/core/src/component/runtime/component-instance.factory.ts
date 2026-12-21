import { ComponentScope } from "../../lifetime/runtime/component-scope.js";
import type { ComponentInstance } from "../contracts/component-instance.contract.js";
import type { ComponentType } from "../types/component.type.js";
import { ComponentValidator } from "./component.validator.js";

/** @description Owns component construction and failure cleanup. */
export class ComponentInstanceFactory {
  /**
   * @description Constructs and validates one independently scoped component.
   * @remarks Captures the identity, prototype and cleanup before invoking author code.
   * @typeParam Options - The configuration accepted by the component constructor.
   * @typeParam Instance - The component instance returned by the constructor.
   * @param component - The component constructor.
   * @param options - Borrowed options for this creation.
   * @returns The active component instance.
   */
  static create<Options, Instance extends ComponentInstance>(
    component: ComponentType<Options, Instance>,
    options: NoInfer<Options>,
  ): Instance {
    const prototype = ComponentValidator.readPrototype(component);
    const identity = ComponentValidator.readIdentity(component);
    const scope = new ComponentScope().view;
    const { dispose } = scope;

    try {
      const instance = new component({ identity, scope, options });
      ComponentValidator.validateInstance(instance, prototype, identity, scope);

      return instance;
    } catch (error) {
      try {
        dispose();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "Component construction and cleanup failed.");
      }

      throw error;
    }
  }
}

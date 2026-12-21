import type { ComponentInstance } from "../../component/contracts/component-instance.contract.js";
import type { ComponentType } from "../../component/types/component.type.js";

/** @description Constructs independent component instances from component classes. */
export interface ComponentApi {
  /**
   * @description Creates an active component with its class identity and independent lifetime.
   * @remarks The constructor must finish synchronously. Failure finalises the newly acquired scope.
   * @typeParam Options - The configuration accepted by the component constructor.
   * @typeParam Instance - The concrete component returned by the constructor.
   * @param component - The constructor with its own frozen identity.
   * @param options - Borrowed creation options, including explicit undefined for an unconfigured component.
   * @returns The constructed component instance.
   */
  readonly create: <
    Options = void,
    Instance extends ComponentInstance = ComponentInstance,
  >(
    component: ComponentType<Options, Instance>,
    options: NoInfer<Options>,
  ) => Instance;
}

import type { ComponentScope } from "../../lifetime/contracts/component-scope.contract.js";
import type { ComponentIdentity } from "./component-identity.contract.js";

/**
 * @description Supplies the identity, scope and options for one component construction.
 * @typeParam Options - The options accepted by the concrete component.
 */
export interface ComponentContext<Options = void> {
  /** @description The validated identity captured from the component class. */
  readonly identity: ComponentIdentity;
  /** @description The independently owned scope supplied to the component. */
  readonly scope: ComponentScope;
  /** @description The borrowed options, or undefined for an unconfigured component. */
  readonly options: Options;
}

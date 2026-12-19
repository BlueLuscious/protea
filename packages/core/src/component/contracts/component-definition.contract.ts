import type { ComponentIdentity } from "./component-identity.contract.js";
import type { ComponentDefinitionInput } from "./component-definition-input.contract.js";

/**
 * @description A prepared component type retaining a direct model constructor and frozen identity.
 * @remarks Core invokes the constructor for each instance with an independent scope.
 * @typeParam Options - The options accepted by the constructor.
 * @typeParam Surface - The model's public members.
 */
export interface ComponentDefinition<Options = void, Surface extends object = object>
  extends ComponentDefinitionInput<Options, Surface> {
  /** @description The frozen logical identity, with an absent namespace omitted by Core. */
  readonly identity: ComponentIdentity;
}

import type { ComponentDefinitionInput } from "./component-definition-input.contract.js";
import type { ComponentIdentity } from "./component-identity.contract.js";

/**
 * @description A prepared component type with frozen identity and a stable recipe reference.
 * @remarks Core runs the recipe during Component.create and assembles the returned surface.
 * @typeParam Options - The options accepted by the recipe.
 * @typeParam Surface - The recipe's flat public members.
 */
export interface ComponentDefinition<Options = void, Surface extends object = object>
  extends ComponentDefinitionInput<Options, Surface> {
  /** @description The prepared identity, with an absent namespace omitted by Core. */
  readonly identity: ComponentIdentity;
}

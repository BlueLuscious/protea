import type { TComponentSurfaceRestrictions } from "../types/internal/component-surface-restrictions.type.js";
import type { ComponentIdentity } from "./component-identity.contract.js";
import type { ComponentScope } from "./component-scope.contract.js";

/**
 * @description Author-supplied identity and model constructor for direct instance construction.
 * @typeParam Options - The options accepted by the constructor.
 * @typeParam Surface - The model's public members.
 */
export interface ComponentDefinitionInput<Options = void, Surface extends object = object> {
  /** @description Logical identity data to validate and copy. */
  readonly identity: {
    readonly name: ComponentIdentity["name"];
    readonly namespace?: ComponentIdentity["namespace"];
  };
  /** @description Constructs one independently scoped model exposing its own component contract. */
  readonly model: new (scope: ComponentScope, options: Options) => Surface & TComponentSurfaceRestrictions;
  /** @description Excludes the retired setup authoring protocol. */
  readonly setup?: never;
}

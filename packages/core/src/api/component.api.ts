import type { ComponentDefinitionInput } from "../component/contracts/component-definition-input.contract.js";
import { ComponentDefinitionFactory } from "../component/runtime/component-definition.factory.js";
import { ComponentInstanceFactory } from "../component/runtime/component-instance.factory.js";
import type { ComponentApi } from "./contracts/component-api.contract.js";

/** @description Shared internal authority for preparing and validating definitions. */
const componentDefinitionFactory = new ComponentDefinitionFactory();

/** @description Shared internal authority for constructing independent instances. */
const componentInstanceFactory = new ComponentInstanceFactory(componentDefinitionFactory);

/** @description Immutable public API for preparing model definitions and creating instances. */
export const Component = Object.freeze<ComponentApi>({
  define<Options, Surface extends object>(input: ComponentDefinitionInput<Options, Surface>) {
    return componentDefinitionFactory.create(input);
  },

  create(definition, ...options) {
    return componentInstanceFactory.create(definition, ...options);
  },
});

import { ComponentInstanceFactory } from "../component/runtime/component-instance.factory.js";
import type { ComponentApi } from "./contracts/component-api.contract.js";

/** @description Immutable public API for creating independent component instances. */
export const Component = Object.freeze<ComponentApi>({
  create(component, options) {
    return ComponentInstanceFactory.create(component, options);
  },
});

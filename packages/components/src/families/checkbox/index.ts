import type { CheckboxApi } from "./primary/contracts/checkbox-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { CheckboxComponent } from "./primary/runtime/checkbox.component.js";
import type { CheckboxOptionsType } from "./primary/types/checkbox-options.type.js";

/** @description Immutable public API for creating independent Checkbox instances. */
export const Checkbox = Object.freeze({
  /**
   * @description Creates an independent Checkbox on a Core-owned scope.
   * @param options - Internal or external checked-state configuration.
   * @returns The active Checkbox component with its own lifetime.
   */
  create(options: CheckboxOptionsType): CheckboxComponent {
    return Component.create(CheckboxComponent, options);
  },
} satisfies CheckboxApi);

export { CheckboxComponent } from "./primary/runtime/checkbox.component.js";
export type { CheckboxApi } from "./primary/contracts/checkbox-api.contract.js";
export type { CheckboxInstance } from "./primary/contracts/checkbox-instance.contract.js";
export type { CheckboxOptionsType } from "./primary/types/checkbox-options.type.js";

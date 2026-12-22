import type { ButtonApi } from "./primary/contracts/button-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ButtonComponent } from "./primary/runtime/button.component.js";
import type { ButtonOptionsType } from "./primary/types/button-options.type.js";

/** @description Immutable public API for creating independent Button instances. */
export const Button = Object.freeze({
  /**
   * @description Creates an independent Button on a Core-owned scope.
   * @param options - Optional initial availability. Omission starts enabled.
   * @returns The active Button component with its own lifetime.
   */
  create(options?: ButtonOptionsType): ButtonComponent {
    return Component.create(ButtonComponent, options);
  },
} satisfies ButtonApi);

export { ButtonComponent } from "./primary/runtime/button.component.js";
export type { ButtonApi } from "./primary/contracts/button-api.contract.js";
export type { ButtonInstance } from "./primary/contracts/button-instance.contract.js";
export type { ButtonDisabledChangeType } from "./shared/types/button-disabled-change.type.js";
export type { ButtonOptionsType } from "./primary/types/button-options.type.js";

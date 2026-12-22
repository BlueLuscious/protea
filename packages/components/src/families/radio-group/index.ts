import type { RadioGroupApi } from "./primary/contracts/radio-group-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { RadioGroupComponent } from "./primary/runtime/radio-group.component.js";
import type { RadioGroupOptionsType } from "./primary/types/radio-group-options.type.js";

/** @description Immutable public API for creating independent RadioGroup instances. */
export const RadioGroup = Object.freeze({
  /**
   * @description Creates an independent RadioGroup on a Core-owned scope.
   * @param options - Fixed options and the initial choice.
   * @returns The active RadioGroup component with its own lifetime.
   */
  create(options: RadioGroupOptionsType): RadioGroupComponent {
    return Component.create(RadioGroupComponent, options);
  },
} satisfies RadioGroupApi);

export { RadioGroupComponent } from "./primary/runtime/radio-group.component.js";
export type { RadioGroupApi } from "./primary/contracts/radio-group-api.contract.js";
export { radioGroupResultStatuses } from "./primary/constants/radio-group-result-statuses.constant.js";
export type { RadioChoice } from "./primary/contracts/radio-choice.contract.js";
export type { RadioGroupInstance } from "./primary/contracts/radio-group-instance.contract.js";
export type { RadioGroupChangeType } from "./primary/types/radio-group-change.type.js";
export type { RadioGroupOptionsType } from "./primary/types/radio-group-options.type.js";
export type { RadioGroupResultStatusType } from "./primary/types/radio-group-result-status.type.js";
export type { RadioGroupResultType } from "./primary/types/radio-group-result.type.js";

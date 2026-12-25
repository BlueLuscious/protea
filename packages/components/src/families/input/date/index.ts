import { Component } from "@luscious-garden/protea-core";
import type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
import type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";
import { DateInputComponent } from "./runtime/date-input.component.js";

/** @description Immutable public API for creating independent DateInput instances. */
export const DateInput = Object.freeze({
  /**
   * @description Creates an independent editor for a Gregorian calendar date.
   * @param options - Optional initial value. Omission starts empty.
   * @returns The DateInput component with its own lifetime.
   */
  create(options?: TemporalInputOptionsType): DateInputComponent {
    return Component.create(DateInputComponent, options);
  },
} satisfies TemporalInputApi);

export { DateInputComponent } from "./runtime/date-input.component.js";
export type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
export type { TemporalInputInstance } from "../shared/contracts/temporal-input-instance.contract.js";
export type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";

import { Component } from "@luscious-garden/protea-core";
import type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
import type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";
import { LocalDateTimeInputComponent } from "./runtime/local-date-time-input.component.js";

/** @description Immutable public API for creating independent LocalDateTimeInput instances. */
export const LocalDateTimeInput = Object.freeze({
  /**
   * @description Creates an independent editor for a local date and time.
   * @param options - Optional initial value. Omission starts empty.
   * @returns The LocalDateTimeInput component with its own lifetime.
   */
  create(options?: TemporalInputOptionsType): LocalDateTimeInputComponent {
    return Component.create(LocalDateTimeInputComponent, options);
  },
} satisfies TemporalInputApi);

export { LocalDateTimeInputComponent } from "./runtime/local-date-time-input.component.js";
export type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
export type { TemporalInputInstance } from "../shared/contracts/temporal-input-instance.contract.js";
export type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";

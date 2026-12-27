import { Component } from "@luscious-garden/protea-core";
import type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
import type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";
import { TimeInputComponent } from "./runtime/time-input.component.js";

/** @description Immutable public API for creating independent TimeInput instances. */
export const TimeInput = Object.freeze({
  /**
   * @description Creates an independent editor for a wall-clock time.
   * @param options - Optional initial value. Omission starts empty.
   * @returns The TimeInput component with its own lifetime.
   */
  create(options?: TemporalInputOptionsType): TimeInputComponent {
    return Component.create(TimeInputComponent, options);
  },
} satisfies TemporalInputApi);

export { TimeInputComponent } from "./runtime/time-input.component.js";
export type { TemporalInputApi } from "../shared/contracts/temporal-input-api.contract.js";
export type { TemporalInputInstance } from "../shared/contracts/temporal-input-instance.contract.js";
export type { TemporalInputOptionsType } from "../shared/types/temporal-input-options.type.js";

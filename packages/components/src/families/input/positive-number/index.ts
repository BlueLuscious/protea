import { Component } from "@luscious-garden/protea-core";
import type { PositiveNumberInputApi } from "./contracts/positive-number-input-api.contract.js";
import { PositiveNumberInputComponent } from "./runtime/positive-number-input.component.js";
import type { PositiveNumberInputOptionsType } from "./types/positive-number-input-options.type.js";

/** @description Immutable public API for creating independent PositiveNumberInput instances. */
export const PositiveNumberInput = Object.freeze({
  /**
   * @description Creates an independent editor for strictly positive numbers.
   * @param options - The required initial value and optional numeric domain.
   * @returns The active PositiveNumberInput component with its own lifetime.
   */
  create(options: PositiveNumberInputOptionsType): PositiveNumberInputComponent {
    return Component.create(PositiveNumberInputComponent, options);
  },
} satisfies PositiveNumberInputApi);

export { PositiveNumberInputComponent } from "./runtime/positive-number-input.component.js";
export type { PositiveNumberInputApi } from "./contracts/positive-number-input-api.contract.js";
export type { PositiveNumberInputOptionsType } from "./types/positive-number-input-options.type.js";
export type { NumberInputInstance } from "../number/contracts/number-input-instance.contract.js";
export type { NumberInputResultType } from "../number/types/number-input-result.type.js";
export type { NumberInputValueChangeType } from "../number/types/number-input-value-change.type.js";

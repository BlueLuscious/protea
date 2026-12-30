import { Component } from "@luscious-garden/protea-core";
import type { DecimalInputApi } from "./contracts/decimal-input-api.contract.js";
import { DecimalInputComponent } from "./runtime/decimal-input.component.js";
import type { DecimalInputOptionsType } from "./types/decimal-input-options.type.js";

/** @description Immutable public API for creating independent DecimalInput instances. */
export const DecimalInput = Object.freeze({
  /**
   * @description Creates an independent editor for an exact decimal value.
   * @param options - The required decimal text and optional scale and sign.
   * @returns The active DecimalInput component with its own lifetime.
   */
  create(options: DecimalInputOptionsType): DecimalInputComponent {
    return Component.create(DecimalInputComponent, options);
  },
} satisfies DecimalInputApi);

export { DecimalInputComponent } from "./runtime/decimal-input.component.js";
export type { DecimalInputApi } from "./contracts/decimal-input-api.contract.js";
export type { DecimalInputInstance } from "./contracts/decimal-input-instance.contract.js";
export type { DecimalInputOptionsType } from "./types/decimal-input-options.type.js";
export type { DecimalInputResultType } from "./types/decimal-input-result.type.js";
export type { DecimalInputValueChangeType } from "./types/decimal-input-value-change.type.js";

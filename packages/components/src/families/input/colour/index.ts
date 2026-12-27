import { Component } from "@luscious-garden/protea-core";
import type { ColourInputApi } from "./contracts/colour-input-api.contract.js";
import { ColourInputComponent } from "./runtime/colour-input.component.js";
import type { ColourInputOptionsType } from "./types/colour-input-options.type.js";

/** @description Immutable public API for creating independent ColourInput instances. */
export const ColourInput = Object.freeze({
  /**
   * @description Creates an independent editor for an opaque sRGB colour.
   * @param options - The required initial six-digit hexadecimal colour.
   * @returns The active ColourInput component with its own lifetime.
   * @throws {TypeError} If the options are invalid or the initial value is not a string.
   * @throws {RangeError} If the initial string lies outside the colour domain.
   */
  create(options: ColourInputOptionsType): ColourInputComponent {
    return Component.create(ColourInputComponent, options);
  },
} satisfies ColourInputApi);

export { ColourInputComponent } from "./runtime/colour-input.component.js";
export type { ColourInputApi } from "./contracts/colour-input-api.contract.js";
export type { ColourInputInstance } from "./contracts/colour-input-instance.contract.js";
export type { ColourInputOptionsType } from "./types/colour-input-options.type.js";

import type { TextInputApi } from "./contracts/text-input-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { TextInputComponent } from "./runtime/text-input.component.js";
import type { TextInputOptionsType } from "./types/text-input-options.type.js";

/** @description Immutable public API for creating independent TextInput instances. */
export const TextInput = Object.freeze({
  /**
   * @description Creates an independent TextInput on a Core-owned scope.
   * @param options - Optional exact initial text. Omission starts empty.
   * @returns The active TextInput component with its own lifetime.
   */
  create(options?: TextInputOptionsType): TextInputComponent {
    return Component.create(TextInputComponent, options);
  },
} satisfies TextInputApi);

export { TextInputComponent } from "./runtime/text-input.component.js";
export type { TextInputApi } from "./contracts/text-input-api.contract.js";
export type { TextInputInstance } from "./contracts/text-input-instance.contract.js";
export type { TextInputOptionsType } from "./types/text-input-options.type.js";
export type { TextInputResultType } from "./types/text-input-result.type.js";
export type { TextInputValueChangeType } from "./types/text-input-value-change.type.js";
export type { ConfirmedValueResultType } from "../../../capabilities/inputting/primary/types/confirmed-value-result.type.js";

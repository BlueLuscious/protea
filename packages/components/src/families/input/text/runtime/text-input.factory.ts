import type { TextInputFactoryApi } from "../contracts/text-input-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { TextInputComponent } from "./text-input.component.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";

/** @description Convenience factory for TextInputComponent. */
export class TextInputFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent TextInput on a Core-owned scope.
   * @param options - Optional exact initial text. Omission starts empty.
   * @returns The active TextInput component with its own lifetime.
   */
  static readonly create = (options?: TextInputOptionsType): TextInputComponent => {
    return Component.create(TextInputComponent, options);
  };
}

Object.freeze(TextInputFactory satisfies TextInputFactoryApi);

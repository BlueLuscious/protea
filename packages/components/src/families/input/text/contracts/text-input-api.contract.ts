import type { ComponentType } from "@luscious-garden/protea-core";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";
import type { TextInputInstance } from "./text-input-instance.contract.js";

/** @description Creates independent TextInput instances with caller-owned lifetimes. */
export interface TextInputApi extends ComponentType<TextInputOptionsType | undefined, TextInputInstance> {
  /**
   * @description Creates an active TextInput instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @returns A new TextInput instance whose caller owns disposal.
   */
  readonly create: (options?: TextInputOptionsType) => TextInputInstance;
}

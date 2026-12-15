import type { TextInputDefinition } from "../../api/input/text/recipe.definition.js";
import type { TextInputOptionsType } from "../types/text-input-options.type.js";
import type { TextInputInstance } from "./text-input-instance.contract.js";

/** @description Creates independent TextInput instances with caller-owned lifetimes. */
export interface TextInputApi {
  /** @description The prepared TextInput definition retained by instances from both creation entries. */
  readonly definition: typeof TextInputDefinition;
  /**
   * @description Creates an active TextInput instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @returns A new TextInput instance whose caller owns disposal.
   */
  readonly create: (options?: TextInputOptionsType) => TextInputInstance;
}

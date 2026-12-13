import type { TextFieldDefinition } from "../../api/text-field/recipe.definition.js";
import type { TextFieldOptionsType } from "../types/text-field-options.type.js";
import type { TextFieldInstance } from "./text-field-instance.contract.js";

/** @description Creates independent TextField instances with caller-owned lifetimes. */
export interface TextFieldApi {
  /** @description The prepared TextField definition retained by instances from both creation entries. */
  readonly definition: typeof TextFieldDefinition;
  /**
   * @description Creates an active TextField instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Initial string configuration. Omission or undefined starts with an empty string.
   * @returns A new TextField instance whose caller owns disposal.
   */
  readonly create: (options?: TextFieldOptionsType) => TextFieldInstance;
}

import type { MultipleAccordionDefinition } from "../../../definitions/accordion/multiple/recipe.definition.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { MultipleAccordionInstance } from "./multiple-accordion-instance.contract.js";

/** @description Creates Accordion instances with multiple opening and caller-owned lifetimes. */
export interface MultipleAccordionApi {
  /** @description The prepared multiple definition retained by instances from both creation entries. */
  readonly definition: typeof MultipleAccordionDefinition;
  /**
   * @description Creates an active multiple Accordion instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Required section keys and optional initial open keys.
   * @returns A new multiple Accordion instance whose caller owns disposal.
   */
  readonly create: (options: MultipleAccordionOptionsType) => MultipleAccordionInstance;
}

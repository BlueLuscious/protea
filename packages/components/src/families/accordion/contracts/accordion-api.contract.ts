import type { AccordionDefinition } from "../../../definitions/accordion/recipe.definition.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";
import type { AccordionInstance } from "./accordion-instance.contract.js";

/** @description Creates exclusive Accordion instances with caller-owned lifetimes. */
export interface AccordionApi {
  /** @description The prepared Accordion definition retained by instances from both creation entries. */
  readonly definition: typeof AccordionDefinition;
  /**
   * @description Creates an active Accordion instance with its own scope.
   * @remarks Core finalises the new scope if setup fails.
   * @param options - Required section keys and optional initial opening.
   * @returns A new Accordion instance whose caller owns disposal.
   */
  readonly create: (options: AccordionOptionsType) => AccordionInstance;
}

import type { AccordionInstance } from "../../components/accordion/contracts/accordion-instance.contract.js";
import type { AccordionOptionsType } from "../../components/accordion/types/accordion-options.type.js";

/** @description Creates independent Accordion models with caller-owned lifetimes. */
export interface AccordionApi {
  /** @description The prepared Accordion definition shared by both creation entries. */
  readonly definition: AccordionInstance["definition"];

  /**
   * @description Creates an active Accordion with fixed sections and one open section or none.
   * @remarks Failed setup finalises the scope created for that attempt.
   * @param options - The captured section keys and optional initial opening.
   * @returns A new model whose caller owns disposal authority.
   */
  readonly create: (options: AccordionOptionsType) => AccordionInstance;
}

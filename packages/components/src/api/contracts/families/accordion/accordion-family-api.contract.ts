import type { AccordionApi } from "./accordion-api.contract.js";
import type { MultipleAccordionApi } from "./multiple-accordion-api.contract.js";

/** @description Extends exclusive Accordion construction with a multiple opening entry. */
export interface AccordionFamilyApi extends AccordionApi {
  /** @description The creation API for Accordion's multiple opening policy. */
  readonly multiple: MultipleAccordionApi;
}

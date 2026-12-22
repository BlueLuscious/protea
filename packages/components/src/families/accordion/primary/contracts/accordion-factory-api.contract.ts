import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";
import type { AccordionInstance } from "./accordion-instance.contract.js";

/** @description Creates exclusive Accordion instances with caller-owned lifetimes. */
export interface AccordionFactoryApi extends FamilyFactoryApi<(options: AccordionOptionsType) => AccordionInstance> {}

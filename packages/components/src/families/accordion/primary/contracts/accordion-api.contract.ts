import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";
import type { AccordionInstance } from "./accordion-instance.contract.js";

/** @description Creates exclusive Accordion instances with caller-owned lifetimes. */
export interface AccordionApi extends ComponentFactoryApi<AccordionInstance, [options: AccordionOptionsType]> {}

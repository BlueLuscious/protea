import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { MultipleAccordionInstance } from "./multiple-accordion-instance.contract.js";

/** @description Creates Accordion instances with multiple opening and caller-owned lifetimes. */
export interface MultipleAccordionApi extends ComponentFactoryApi<MultipleAccordionInstance, [options: MultipleAccordionOptionsType]> {}

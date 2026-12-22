import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { MultipleAccordionInstance } from "./multiple-accordion-instance.contract.js";

/** @description Creates Accordion instances with multiple opening and caller-owned lifetimes. */
export interface MultipleAccordionFactoryApi extends FamilyFactoryApi<(options: MultipleAccordionOptionsType) => MultipleAccordionInstance> {}

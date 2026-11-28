import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";
import type { IAccordionSurface } from "./internal/accordion-surface.contract.js";

/**
 * @description A fixed group of Accordion sections with an independent component lifetime.
 * @see [Accordion](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/components/accordion/index.md).
 */
export interface AccordionInstance extends ComponentInstance<ComponentDefinition<AccordionOptionsType, IAccordionSurface>>, IAccordionSurface {}

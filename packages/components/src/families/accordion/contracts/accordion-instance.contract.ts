import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";
import type { IAccordionSurface } from "./internal/accordion-surface.contract.js";

/**
 * @description An Accordion instance with an independent lifetime and exclusive opening over fixed sections.
 * @remarks At most one section can be open, and all may close. Disposal preserves the last
 * readable section keys and opening state.
 * @see [Accordion](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md)
 */
export interface AccordionInstance extends ComponentInstance<
  ComponentDefinition<AccordionOptionsType, IAccordionSurface>
>, IAccordionSurface {}

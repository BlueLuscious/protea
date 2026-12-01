import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { IMultipleAccordionSurface } from "./internal/multiple-accordion-surface.contract.js";

/**
 * @description An Accordion instance with its own lifetime and independent opening over fixed sections.
 * @remarks Any combination of captured sections may be open. Finalisation retains the last snapshot.
 * @see [Multiple Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#multiple-construction)
 */
export interface MultipleAccordionInstance extends ComponentInstance<
  ComponentDefinition<
    MultipleAccordionOptionsType,
    IMultipleAccordionSurface
  >
>, IMultipleAccordionSurface {}

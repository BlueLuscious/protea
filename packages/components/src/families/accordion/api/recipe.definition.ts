import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import { AccordionModel } from "../runtime/accordion.model.js";
import type { IAccordionSurface } from "../contracts/internal/accordion-surface.contract.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/**
 * @description The prepared Accordion definition used by the family API and explicit Core creation.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#construction-and-ownership)
 */
export const AccordionDefinition: ComponentDefinition<
  AccordionOptionsType,
  IAccordionSurface
> = Component.define({
  identity: { namespace: "protea", name: "accordion" },

  model: AccordionModel,
});

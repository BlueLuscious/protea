import { Component, type ComponentDefinition } from "@luscious-garden/protea-core";
import type { IMultipleAccordionSurface } from "../contracts/internal/multiple-accordion-surface.contract.js";
import { MultipleAccordionModel } from "../runtime/multiple-accordion.model.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";

/**
 * @description The prepared definition for Accordion's multiple opening policy.
 * @remarks Core creates one model on the supplied instance scope.
 * @see [Multiple Accordion construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/accordion/index.md#multiple-construction)
 */
export const MultipleAccordionDefinition: ComponentDefinition<
  MultipleAccordionOptionsType,
  IMultipleAccordionSurface
> = Component.define({
  identity: { namespace: "protea", name: "multiple-accordion" },

  model: MultipleAccordionModel,
});

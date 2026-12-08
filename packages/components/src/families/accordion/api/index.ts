import { Component } from "@luscious-garden/protea-core";
import { AccordionDefinition } from "../../../definitions/accordion/recipe.definition.js";
import { MultipleAccordionDefinition } from "../../../definitions/accordion/multiple/recipe.definition.js";
import type { AccordionApi } from "../contracts/accordion-api.contract.js";
import type { AccordionFamilyApi } from "../contracts/accordion-family-api.contract.js";
import type { MultipleAccordionApi } from "../contracts/multiple-accordion-api.contract.js";

/** @description Immutable public API for creating independent exclusive and multiple Accordion instances. */
export const Accordion = Object.freeze<AccordionFamilyApi>({
  definition: AccordionDefinition,

  create(options) {
    return Component.create(AccordionDefinition, options);
  },

  multiple: Object.freeze<MultipleAccordionApi>({
    definition: MultipleAccordionDefinition,

    create(options) {
      return Component.create(MultipleAccordionDefinition, options);
    },
  }),
});

export type { AccordionApi, AccordionFamilyApi, MultipleAccordionApi };
export type { AccordionInstance } from "../contracts/accordion-instance.contract.js";
export type { MultipleAccordionInstance } from "../contracts/multiple-accordion-instance.contract.js";
export type { AccordionOptionsType } from "../types/accordion-options.type.js";
export type { MultipleAccordionChangeType } from "../types/multiple-accordion-change.type.js";
export type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
export type { MultipleAccordionResultType } from "../types/multiple-accordion-result.type.js";

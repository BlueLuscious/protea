import { Component } from "@luscious-garden/protea-core";
import { MultipleAccordionDefinition } from "./recipe.definition.js";
import type { MultipleAccordionApi } from "../../../accordion/contracts/multiple-accordion-api.contract.js";

/** @description Immutable public API for creating independent multiple Accordion instances. */
export const MultipleAccordion = Object.freeze<MultipleAccordionApi>({
  definition: MultipleAccordionDefinition,

  create(options) {
    return Component.create(MultipleAccordionDefinition, options);
  },
});

export type { MultipleAccordionApi };
export type { MultipleAccordionInstance } from "../../../accordion/contracts/multiple-accordion-instance.contract.js";
export type { MultipleAccordionChangeType } from "../../../accordion/types/multiple-accordion-change.type.js";
export type { MultipleAccordionOptionsType } from "../../../accordion/types/multiple-accordion-options.type.js";
export type { MultipleAccordionResultType } from "../../../accordion/types/multiple-accordion-result.type.js";

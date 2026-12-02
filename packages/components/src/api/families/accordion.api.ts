import { Component } from "@luscious-garden/protea-core";
import { AccordionDefinition } from "../../families/accordion/definitions/accordion.definition.js";
import { MultipleAccordionDefinition } from "../../families/accordion/definitions/multiple-accordion.definition.js";
import type { AccordionApi } from "../contracts/families/accordion/accordion-api.contract.js";
import type { AccordionFamilyApi } from "../contracts/families/accordion/accordion-family-api.contract.js";
import type { MultipleAccordionApi } from "../contracts/families/accordion/multiple-accordion-api.contract.js";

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
export type { AccordionInstance } from "../../families/accordion/contracts/accordion-instance.contract.js";
export type { MultipleAccordionInstance } from "../../families/accordion/contracts/multiple-accordion-instance.contract.js";
export type { AccordionOptionsType } from "../../families/accordion/types/accordion-options.type.js";
export type { MultipleAccordionChangeType } from "../../families/accordion/types/multiple-accordion-change.type.js";
export type { MultipleAccordionOptionsType } from "../../families/accordion/types/multiple-accordion-options.type.js";
export type { MultipleAccordionResultType } from "../../families/accordion/types/multiple-accordion-result.type.js";

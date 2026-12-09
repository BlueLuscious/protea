import { Component } from "@luscious-garden/protea-core";
import { AccordionDefinition } from "./recipe.definition.js";
import type { AccordionApi } from "../../accordion/contracts/accordion-api.contract.js";

/** @description Immutable public API for creating independent exclusive Accordion instances. */
export const Accordion = Object.freeze<AccordionApi>({
  definition: AccordionDefinition,

  create(options) {
    return Component.create(AccordionDefinition, options);
  },
});

export type { AccordionApi };
export type { AccordionInstance } from "../../accordion/contracts/accordion-instance.contract.js";
export type { AccordionOptionsType } from "../../accordion/types/accordion-options.type.js";

import { Component } from "@luscious-garden/protea-core";
import { AccordionDefinition } from "../../components/accordion/definitions/accordion.definition.js";
import type { AccordionApi } from "../contracts/accordion-api.contract.js";

/** @description Immutable public API for creating independent Accordion instances. */
export const Accordion = Object.freeze<AccordionApi>({
  definition: AccordionDefinition,

  create(options) {
    return Component.create(AccordionDefinition, options);
  },
});

export type { AccordionApi };
export type { AccordionInstance } from "../../components/accordion/contracts/accordion-instance.contract.js";
export type { AccordionOptionsType } from "../../components/accordion/types/accordion-options.type.js";

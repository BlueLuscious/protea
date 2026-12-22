import type { AccordionApi } from "./primary/contracts/accordion-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { AccordionComponent } from "./primary/runtime/accordion.component.js";
import type { AccordionOptionsType } from "./primary/types/accordion-options.type.js";

/** @description Immutable public API for creating independent Accordion instances. */
export const Accordion = Object.freeze({
  /**
   * @description Creates an independent Accordion on a Core-owned scope.
   * @param options - Fixed sections and initial exclusive opening.
   * @returns The active Accordion component with its own lifetime.
   */
  create(options: AccordionOptionsType): AccordionComponent {
    return Component.create(AccordionComponent, options);
  },
} satisfies AccordionApi);

export { AccordionComponent } from "./primary/runtime/accordion.component.js";
export type { AccordionApi } from "./primary/contracts/accordion-api.contract.js";
export type { AccordionInstance } from "./primary/contracts/accordion-instance.contract.js";
export type { AccordionOptionsType } from "./primary/types/accordion-options.type.js";

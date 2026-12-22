import type { AccordionFactoryApi } from "../contracts/accordion-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { AccordionComponent } from "./accordion.component.js";
import type { AccordionOptionsType } from "../types/accordion-options.type.js";

/** @description Convenience factory for AccordionComponent. */
export class AccordionFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Accordion on a Core-owned scope.
   * @param options - Fixed sections and initial exclusive opening.
   * @returns The active Accordion component with its own lifetime.
   */
  static readonly create = (options: AccordionOptionsType): AccordionComponent => {
    return Component.create(AccordionComponent, options);
  };
}

Object.freeze(AccordionFactory satisfies AccordionFactoryApi);

import type { MultipleAccordionFactoryApi } from "../contracts/multiple-accordion-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { MultipleAccordionComponent } from "./multiple-accordion.component.js";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";

/** @description Convenience factory for MultipleAccordionComponent. */
export class MultipleAccordionFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent MultipleAccordion on a Core-owned scope.
   * @param options - Fixed sections and initial open membership.
   * @returns The active MultipleAccordion component with its own lifetime.
   */
  static readonly create = (options: MultipleAccordionOptionsType): MultipleAccordionComponent => {
    return Component.create(MultipleAccordionComponent, options);
  };
}

Object.freeze(MultipleAccordionFactory satisfies MultipleAccordionFactoryApi);

import type { MultipleAccordionApi } from "./contracts/multiple-accordion-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { MultipleAccordionComponent } from "./runtime/multiple-accordion.component.js";
import type { MultipleAccordionOptionsType } from "./types/multiple-accordion-options.type.js";

/** @description Immutable public API for creating independent MultipleAccordion instances. */
export const MultipleAccordion = Object.freeze({
  /**
   * @description Creates an independent MultipleAccordion on a Core-owned scope.
   * @param options - Fixed sections and initial open membership.
   * @returns The active MultipleAccordion component with its own lifetime.
   */
  create(options: MultipleAccordionOptionsType): MultipleAccordionComponent {
    return Component.create(MultipleAccordionComponent, options);
  },
} satisfies MultipleAccordionApi);

export { MultipleAccordionComponent } from "./runtime/multiple-accordion.component.js";
export type { MultipleAccordionApi } from "./contracts/multiple-accordion-api.contract.js";
export type { MultipleAccordionInstance } from "./contracts/multiple-accordion-instance.contract.js";
export type { MultipleAccordionChangeType } from "./types/multiple-accordion-change.type.js";
export type { MultipleAccordionOptionsType } from "./types/multiple-accordion-options.type.js";
export type { MultipleAccordionResultType } from "./types/multiple-accordion-result.type.js";

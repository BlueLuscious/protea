import type { ComponentType } from "@luscious-garden/protea-core";
import type { MultipleAccordionOptionsType } from "../types/multiple-accordion-options.type.js";
import type { MultipleAccordionInstance } from "./multiple-accordion-instance.contract.js";

/** @description Creates Accordion instances with multiple opening and caller-owned lifetimes. */
export interface MultipleAccordionApi extends ComponentType<MultipleAccordionOptionsType, MultipleAccordionInstance> {
  /**
   * @description Creates an active multiple Accordion instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Required section keys and optional initial open keys.
   * @returns A new multiple Accordion instance whose caller owns disposal.
   */
  readonly create: (options: MultipleAccordionOptionsType) => MultipleAccordionInstance;
}

import type { ComponentType } from "@luscious-garden/protea-core";
import type { RadioGroupOptionsType } from "../types/radio-group-options.type.js";
import type { RadioGroupInstance } from "./radio-group-instance.contract.js";

/** @description Creates independent RadioGroup instances with caller-owned lifetimes. */
export interface RadioGroupApi extends ComponentType<RadioGroupOptionsType, RadioGroupInstance> {
  /**
   * @description Creates an active RadioGroup instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - The ordered choices and optional initial selection.
   * @returns A new RadioGroup instance whose caller owns disposal.
   */
  readonly create: (options: RadioGroupOptionsType) => RadioGroupInstance;
}

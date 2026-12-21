import type { ComponentType } from "@luscious-garden/protea-core";
import type { ButtonOptionsType } from "../types/button-options.type.js";
import type { ButtonInstance } from "./button-instance.contract.js";

/** @description Creates independent Button instances with caller-owned lifetimes. */
export interface ButtonApi extends ComponentType<ButtonOptionsType | undefined, ButtonInstance> {
  /**
   * @description Creates an active Button instance with its own scope.
   * @remarks Core finalises the new scope if construction fails.
   * @param options - Initial availability. Omission or undefined starts enabled.
   * @returns A new Button instance whose caller owns disposal.
   */
  readonly create: (options?: ButtonOptionsType) => ButtonInstance;
}

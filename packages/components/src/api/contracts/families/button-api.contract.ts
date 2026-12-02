import type { ButtonInstance } from "../../../families/button/contracts/button-instance.contract.js";
import type { ButtonOptionsType } from "../../../families/button/types/button-options.type.js";

/** @description Creates independent Button instances with caller-owned lifetimes. */
export interface ButtonApi {
  /** @description The prepared Button definition retained by instances from both creation entries. */
  readonly definition: ButtonInstance["definition"];
  /**
   * @description Creates an active Button instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Initial availability. Omission or undefined starts enabled.
   * @returns A new Button instance whose caller owns disposal.
   */
  readonly create: (options?: ButtonOptionsType) => ButtonInstance;
}

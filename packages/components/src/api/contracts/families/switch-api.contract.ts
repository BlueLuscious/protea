import type { SwitchInstance } from "../../../families/switch/contracts/switch-instance.contract.js";
import type { SwitchOptionsType } from "../../../families/switch/types/switch-options.type.js";

/** @description Creates independent Switch instances with caller-owned lifetimes. */
export interface SwitchApi {
  /** @description The prepared Switch definition retained by instances from both creation entries. */
  readonly definition: SwitchInstance["definition"];
  /**
   * @description Creates an active Switch instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Checked-state configuration. The control mode is required.
   * @returns A new Switch instance whose caller owns disposal.
   */
  readonly create: (options: SwitchOptionsType) => SwitchInstance;
}

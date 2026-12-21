import type { ComponentType } from "@luscious-garden/protea-core";
import type { SelectOptionsType } from "../types/select-options.type.js";
import type { SelectInstance } from "./select-instance.contract.js";

/** @description Creates independent Select instances with caller-owned lifetimes. */
export interface SelectApi extends ComponentType<SelectOptionsType, SelectInstance> {
  /**
   * @description Creates an active Select instance with its own scope.
   * @remarks On construction failure, Core finalises the new scope and preserves the borrowed authority.
   * @param options - The ordered choices and application-owned authority.
   * @returns A new Select instance whose caller owns disposal.
   */
  readonly create: (options: SelectOptionsType) => SelectInstance;
}

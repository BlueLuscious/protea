import type { ComponentType } from "@luscious-garden/protea-core";
import type { ModalOptionsType } from "../types/modal-options.type.js";
import type { ModalInstance } from "./modal-instance.contract.js";

/** @description Creates independent Modal instances with caller-owned lifetimes. */
export interface ModalApi extends ComponentType<ModalOptionsType, ModalInstance> {
  /**
   * @description Creates an active Modal instance with its own scope.
   * @remarks On construction failure, Core finalises the new scope and preserves the borrowed authority.
   * @param options - Logical opening configuration. The control mode is required.
   * @returns A new Modal instance whose caller owns disposal.
   */
  readonly create: (options: ModalOptionsType) => ModalInstance;
}

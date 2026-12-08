import type { ModalDefinition } from "../../../definitions/modal/recipe.definition.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";
import type { ModalInstance } from "./modal-instance.contract.js";

/** @description Creates independent Modal instances with caller-owned lifetimes. */
export interface ModalApi {
  /** @description The prepared Modal definition retained by instances from both creation entries. */
  readonly definition: typeof ModalDefinition;
  /**
   * @description Creates an active Modal instance with its own scope.
   * @remarks Setup failure exposes no partial instance. Core finalises the new scope, attempts
   * all registered releases and preserves borrowed lifetimes.
   * @param options - Logical opening configuration. The control mode is required.
   * @returns A new Modal instance whose caller owns disposal.
   */
  readonly create: (options: ModalOptionsType) => ModalInstance;
}

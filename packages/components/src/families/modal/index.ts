import type { ModalApi } from "./primary/contracts/modal-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ModalComponent } from "./primary/runtime/modal.component.js";
import type { ModalOptionsType } from "./primary/types/modal-options.type.js";

/** @description Immutable public API for creating independent Modal instances. */
export const Modal = Object.freeze({
  /**
   * @description Creates an independent Modal on a Core-owned scope.
   * @param options - Internal or external opening configuration.
   * @returns The active Modal component with its own lifetime.
   */
  create(options: ModalOptionsType): ModalComponent {
    return Component.create(ModalComponent, options);
  },
} satisfies ModalApi);

export { ModalComponent } from "./primary/runtime/modal.component.js";
export type { ModalApi } from "./primary/contracts/modal-api.contract.js";
export type { ModalInstance } from "./primary/contracts/modal-instance.contract.js";
export type { ModalOptionsType } from "./primary/types/modal-options.type.js";

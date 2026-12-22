import type { ModalFactoryApi } from "../contracts/modal-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { ModalComponent } from "./modal.component.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";

/** @description Convenience factory for ModalComponent. */
export class ModalFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Modal on a Core-owned scope.
   * @param options - Internal or external opening configuration.
   * @returns The active Modal component with its own lifetime.
   */
  static readonly create = (options: ModalOptionsType): ModalComponent => {
    return Component.create(ModalComponent, options);
  };
}

Object.freeze(ModalFactory satisfies ModalFactoryApi);

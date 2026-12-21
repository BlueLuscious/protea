import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { Opening } from "../../../capabilities/opening/api/index.js";
import type { Openable } from "../../../capabilities/opening/contracts/openable.contract.js";
import type { ModalInstance } from "../contracts/modal-instance.contract.js";
import type { ModalOptionsType } from "../types/modal-options.type.js";

/** @description A modal composed over one logical opening capability. */
export class Modal extends ComponentBase<ModalOptionsType> implements ModalInstance {
  /** @description The shared logical identity of Modal. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "modal" });

  /**
   * @description Creates an active Modal instance with its own scope.
   * @remarks On construction failure, Core finalises the new scope and preserves the borrowed authority.
   * @param options - Logical opening configuration. The control mode is required.
   * @returns A new Modal instance whose caller owns disposal.
   */
  static readonly create = (options: ModalOptionsType): Modal => {
    return Component.create(Modal, options);
  };

  /** @description The private opening capability on this instance scope. */
  readonly #opening: Openable;

  /** @description Requests opening of the component. */
  readonly open: Openable["open"];

  /** @description Requests closing of the component. */
  readonly close: Openable["close"];

  /** @description Observes committed opening changes. */
  readonly subscribeOpenChange: Openable["subscribeOpenChange"];

  /**
   * @description Composes opening on the supplied Core scope.
   * @param context - The instance scope and opening configuration.
   */
  constructor(context: ComponentContext<ModalOptionsType>) {
    super(context);

    const { scope, options } = context;
    this.#opening = Opening.create(scope, options);
    this.open = this.#opening.open.bind(this.#opening);
    this.close = this.#opening.close.bind(this.#opening);
    this.subscribeOpenChange = this.#opening.subscribeOpenChange.bind(this.#opening);
  }

  /**
   * @description Reads the current effective opening state.
   * @returns Whether the component is open.
   */
  get isOpen(): boolean {
    return this.#opening.isOpen;
  }
}

Object.freeze(Modal);

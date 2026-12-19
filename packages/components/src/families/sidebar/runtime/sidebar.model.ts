import type { ComponentScope } from "@luscious-garden/protea-core";
import { Opening } from "../../../capabilities/opening/api/index.js";
import type { Openable } from "../../../capabilities/opening/contracts/openable.contract.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";

/** @description The sidebar model composed over one logical opening capability. */
export class SidebarModel implements Openable {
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
   * @param scope - The active scope supplied by Core.
   * @param options - Opening configuration for this instance.
   */
  constructor(scope: ComponentScope, options: SidebarOptionsType) {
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

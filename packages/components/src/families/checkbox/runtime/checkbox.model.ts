import type { ComponentScope } from "@luscious-garden/protea-core";
import { Checking } from "../../../capabilities/checking/api/index.js";
import type { Checkable } from "../../../capabilities/checking/contracts/checkable.contract.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";

/** @description A Checkbox model with a scoped checking capability. */
export class CheckboxModel implements Checkable {
  /** @description The private checking capability on this instance scope. */
  readonly #checking: Checkable;
  /** @description Requests a new checked state. */
  readonly requestChecked: Checkable["requestChecked"];
  /** @description Observes committed checking changes. */
  readonly subscribeCheckedChange: Checkable["subscribeCheckedChange"];

  /**
   * @description Composes checking on the supplied Core scope.
   * @param scope - The active scope supplied by Core.
   * @param options - Checking configuration for this instance.
   */
  constructor(scope: ComponentScope, options: CheckboxOptionsType) {
    this.#checking = Checking.create(scope, options);
    this.requestChecked = this.#checking.requestChecked.bind(this.#checking);
    this.subscribeCheckedChange = this.#checking.subscribeCheckedChange.bind(this.#checking);
  }

  /**
   * @description Reads the current effective checked state.
   * @returns Whether the checkbox is checked.
   */
  get isChecked(): boolean {
    return this.#checking.isChecked;
  }
}

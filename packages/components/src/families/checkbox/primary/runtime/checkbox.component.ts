import { ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import type { CheckboxInstance } from "../contracts/checkbox-instance.contract.js";
import { Checking } from "../../../../capabilities/checking/index.js";
import type { Checkable } from "../../../../capabilities/checking/primary/contracts/checkable.contract.js";
import type { CheckboxOptionsType } from "../types/checkbox-options.type.js";

/** @description A Checkbox with a scoped checking capability. */
export class CheckboxComponent extends ComponentBase<CheckboxOptionsType> implements CheckboxInstance {
  /** @description The shared logical identity of Checkbox instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "checkbox" });

  /** @description The private checking capability on this instance scope. */
  readonly #checking: Checkable;

  /** @description Requests a new checked state. */
  readonly requestChecked: Checkable["requestChecked"];

  /** @description Observes committed checking changes. */
  readonly subscribeCheckedChange: Checkable["subscribeCheckedChange"];

  /**
   * @description Composes checking on the supplied Core scope.
   * @param context - The instance scope and checking configuration.
   */
  constructor(context: ComponentContext<CheckboxOptionsType>) {
    super(context);

    const { scope, options } = context;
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

Object.freeze(CheckboxComponent);

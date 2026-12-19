import type { ComponentScope } from "@luscious-garden/protea-core";
import { Inputting } from "../../../capabilities/inputting/api/index.js";
import type { Inputtable } from "../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";

/**
 * @description An Input model composed over an application-defined value domain.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 */
export class InputModel<Value extends InputtableValueType> implements Inputtable<Value> {
  /** @description The private editor capability for this instance. */
  readonly #inputtable: Inputtable<Value>;
  /** @description Requests a value using the supplied admission predicate. */
  readonly requestValue: Inputtable<Value>["requestValue"];
  /** @description Observes committed value changes. */
  readonly subscribeValueChange: Inputtable<Value>["subscribeValueChange"];

  /**
   * @description Composes the generic input capability on the supplied Core scope.
   * @param scope - The active scope supplied by Core.
   * @param options - The initial value and synchronous admission predicate.
   */
  constructor(scope: ComponentScope, options: InputOptionsType<Value>) {
    this.#inputtable = Inputting.create(scope, options);
    this.requestValue = this.#inputtable.requestValue.bind(this.#inputtable);
    this.subscribeValueChange = this.#inputtable.subscribeValueChange.bind(this.#inputtable);
  }

  /**
   * @description Reads the confirmed value.
   * @returns The last admitted value.
   */
  get value(): Value {
    return this.#inputtable.value;
  }
}

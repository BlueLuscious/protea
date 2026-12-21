import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { Inputting } from "../../../capabilities/inputting/api/index.js";
import type { Inputtable } from "../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputInstance } from "../contracts/input-instance.contract.js";
import type { InputOptionsType } from "../types/input-options.type.js";

/**
 * @description A generic input composed over an application-defined value domain.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 */
export class Input<Value extends InputtableValueType> extends ComponentBase<InputOptionsType<Value>> implements InputInstance<Value> {
  /** @description The shared logical identity of Input. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "input" });

  /**
   * @description Creates an active Input with its own scope and admission policy.
   * @remarks Core finalises the new scope if construction fails.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and synchronous admission predicate.
   * @returns A new Input instance whose caller owns disposal.
   */
  static readonly create = <Value extends InputtableValueType>(
    options: InputOptionsType<Value>,
  ): Input<Value> => {
    return Component.create<InputOptionsType<Value>, Input<Value>>(Input, options);
  };

  /** @description The private editor capability for this instance. */
  readonly #inputtable: Inputtable<Value>;

  /** @description Requests a value using the supplied admission predicate. */
  readonly requestValue: Inputtable<Value>["requestValue"];

  /** @description Observes committed value changes. */
  readonly subscribeValueChange: Inputtable<Value>["subscribeValueChange"];

  /**
   * @description Composes the generic input capability on the supplied Core scope.
   * @param context - The instance scope, initial value and synchronous admission predicate.
   */
  constructor(context: ComponentContext<InputOptionsType<Value>>) {
    super(context);

    const { scope, options } = context;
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

Object.freeze(Input);

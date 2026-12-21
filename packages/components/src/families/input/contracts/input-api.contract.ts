import type { ComponentContext, ComponentIdentity } from "@luscious-garden/protea-core";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import type { InputInstance } from "./input-instance.contract.js";

/** @description Creates independent Input instances with caller-supplied value domains. */
export interface InputApi {
  /** @description The shared logical identity of Input. */
  readonly identity: ComponentIdentity;

  /**
   * @description Constructs a generic Input on its supplied scope.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param context - Identity, scope and creation options.
   * @returns The concrete Input instance.
   */
  new <Value extends InputtableValueType>(
    context: ComponentContext<InputOptionsType<Value>>,
  ): InputInstance<Value>;

  /**
   * @description Creates an active Input with its own scope and admission policy.
   * @remarks Core finalises the new scope if construction fails.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and synchronous admission predicate.
   * @returns A new Input instance whose caller owns disposal.
   */
  readonly create: <Value extends InputtableValueType>(
    options: InputOptionsType<Value>,
  ) => InputInstance<Value>;
}

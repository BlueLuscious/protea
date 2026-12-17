import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputDefinition } from "../../api/input/recipe.definition.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import type { InputInstance } from "./input-instance.contract.js";

/** @description Creates independent Input instances with caller-supplied value domains. */
export interface InputApi {
  /** @description The canonical prepared Input definition retained by every instance. */
  readonly definition: typeof InputDefinition;
  /**
   * @description Creates an active Input with its own scope and admission policy.
   * @remarks Core finalises the new scope if setup fails.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and synchronous admission predicate.
   * @returns A new Input instance whose caller owns disposal.
   */
  readonly create: <Value extends InputtableValueType>(
    options: InputOptionsType<Value>,
  ) => InputInstance<Value>;
}

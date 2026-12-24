import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/primary/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import type { InputInstance } from "./input-instance.contract.js";

/** @description Creates independent Input instances with caller-supplied value domains. */
export interface InputApi extends ComponentFactoryApi<
  InputInstance<InputtableValueType>,
  [options: InputOptionsType<InputtableValueType>]
> {
  /**
   * @description Creates an independent input with the provided value domain.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param options - The initial value and its synchronous admission predicate.
   * @returns The active input instance with its own lifetime.
   */
  readonly create: <Value extends InputtableValueType>(options: InputOptionsType<Value>) => InputInstance<Value>;
}

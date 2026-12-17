import type { ComponentDefinition, ComponentSetupContext } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputOptionsType } from "../../types/input-options.type.js";

/** @description A Core definition specialising its setup across Input value domains. */
export interface IInputDefinition extends ComponentDefinition<
  InputOptionsType<InputtableValueType>,
  Inputtable<InputtableValueType>
> {
  /**
   * @description Prepares an Input surface for the value domain supplied at creation.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param context - The instance scope and its domain configuration.
   * @returns The flat confirmed-value surface for that domain.
   */
  readonly setup: <Value extends InputtableValueType>(
    this: void,
    context: ComponentSetupContext<InputOptionsType<Value>>,
  ) => Inputtable<Value>;
}

import type { ComponentDefinition, ComponentInstance } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";

/**
 * @description An independent Input instance with an application-defined value domain.
 * @remarks The definition reference has the specialised constructor type for this instance.
 * Disposal releases observations and retains the last confirmed value.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 * @see [Input construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/index.md#generic-editor-construction)
 */
export interface InputInstance<
  Value extends InputtableValueType,
> extends ComponentInstance<
  ComponentDefinition<
    InputOptionsType<Value>,
    Inputtable<Value>
  >
>, Inputtable<Value> {}

import type { ComponentInstance } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/primary/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/primary/types/inputtable-value.type.js";

/**
 * @description An independent Input instance with an application-defined value domain.
 * @remarks Disposal releases observations and retains the last confirmed value.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 * @see [Input construction](https://github.com/BlueLuscious/protea/blob/master/docs/en/packages/components/families/input/index.md#generic-editor-construction)
 */
export interface InputInstance<Value extends InputtableValueType> extends ComponentInstance, Inputtable<Value> {}

import { Component, type ComponentScope } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../capabilities/inputting/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import { InputModel } from "../runtime/input.model.js";

/**
 * @description The generic reusable Input constructor contract.
 * @remarks Exposes the relationship between options and the public value domain.
 * @typeParam Value - The value domain admitted by the supplied predicate.
 */
const model: new <Value extends InputtableValueType>(
  scope: ComponentScope,
  options: InputOptionsType<Value>,
) => Inputtable<Value> = InputModel;

/** @description The canonical prepared Input definition retaining its direct model constructor. */
export const InputDefinition = Component.define({
  identity: { namespace: "protea", name: "input" },
  model,
});

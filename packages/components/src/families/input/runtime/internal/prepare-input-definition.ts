import { Component } from "@luscious-garden/protea-core";
import type { Inputtable } from "../../../../capabilities/inputting/contracts/inputtable.contract.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/types/inputtable-value.type.js";
import type { IInputDefinition } from "../../contracts/internal/input-definition.contract.js";
import type { InputOptionsType } from "../../types/input-options.type.js";

/**
 * @description Prepares an Input definition and preserves its generic recipe signature.
 * @remarks Core captures the supplied setup by reference. Recognising that exact function
 * recovers its generic signature within Core's fixed options and surface parameters.
 * @param input - The authored identity and domain-generic recipe.
 * @returns The canonical prepared definition with its generic recipe.
 * @throws {Error} If the prepared definition fails to retain the supplied setup.
 */
export function prepareInputDefinition(input: IInputDefinition): IInputDefinition {
  const definition = Component.define<
    InputOptionsType<InputtableValueType>,
    Inputtable<InputtableValueType>
  >(input);

  function hasGenericSetup(candidate: typeof definition): candidate is IInputDefinition {
    return candidate.setup === input.setup;
  }

  if (!hasGenericSetup(definition)) {
    throw new Error("The prepared Input definition must retain its generic setup.");
  }

  return definition;
}

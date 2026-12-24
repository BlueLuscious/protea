import type { ComponentScope } from "@luscious-garden/protea-core";
import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { Inputtable } from "./inputtable.contract.js";
import type { InputtableOptionsType } from "../types/inputtable-options.type.js";
import type { InputtableValueType } from "../types/inputtable-value.type.js";

/** @description Creates independent confirmed values within borrowed component lifetimes. */
export interface InputtingApi extends CapabilityFactoryApi<
  Inputtable<InputtableValueType>,
  [options: InputtableOptionsType<InputtableValueType>]
> {
  /**
   * @description Validates the initial value and registers cleanup with an active scope.
   * @remarks The caller owns the supplied scope. The capability owns its value and observations.
   * @typeParam Value - The value domain admitted by the supplied predicate.
   * @param scope - The borrowed active lifetime and cleanup owner.
   * @param options - Initial value and synchronous admission policy.
   * @returns A new inputtable capability sharing the supplied scope's lifetime.
   * @throws {TypeError} If the scope, configuration, value type or predicate result is invalid.
   * @throws {RangeError} If the supplied predicate denies the initial value.
   */
  readonly create: <Value extends InputtableValueType>(
    scope: ComponentScope,
    options: InputtableOptionsType<Value>,
  ) => Inputtable<Value>;
}

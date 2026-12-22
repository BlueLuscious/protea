import type { FamilyFactoryApi } from "../../../../shared/contracts/family-factory-api.contract.js";
import type { InputtableValueType } from "../../../../capabilities/inputting/primary/types/inputtable-value.type.js";
import type { InputOptionsType } from "../types/input-options.type.js";
import type { InputInstance } from "./input-instance.contract.js";

/** @description Creates independent Input instances with caller-supplied value domains. */
export interface InputFactoryApi extends FamilyFactoryApi<
  <Value extends InputtableValueType>(options: InputOptionsType<Value>) => InputInstance<Value>
> {}

import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { MultipleOpenableGroup } from "./multiple-openable-group.contract.js";
import type { MultipleOpenableGroupOptionsType } from "../types/multiple-openable-group-options.type.js";

/** @description Creates multiple opening groups with fixed membership and configurable initial open keys. */
export interface MultipleOpeningApi extends CapabilityFactoryApi<
  MultipleOpenableGroup,
  [options: MultipleOpenableGroupOptionsType]
> {}

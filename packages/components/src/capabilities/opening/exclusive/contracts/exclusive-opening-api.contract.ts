import type { CapabilityFactoryApi } from "../../../shared/contracts/capability-factory-api.contract.js";
import type { ExclusiveOpenableGroup } from "./exclusive-openable-group.contract.js";
import type { ExclusiveOpenableGroupOptionsType } from "../types/exclusive-openable-group-options.type.js";

/** @description Creates exclusive opening groups with fixed membership and an optional initial open key. */
export interface ExclusiveOpeningApi extends CapabilityFactoryApi<
  ExclusiveOpenableGroup,
  [options: ExclusiveOpenableGroupOptionsType]
> {}

import type { ComponentScope } from "@luscious-garden/protea-core";
import type { ExclusiveOpenableGroup } from "../../../capabilities/opening/exclusive-openable-group/contracts/exclusive-openable-group.contract.js";
import type { ExclusiveOpenableGroupOptionsType } from "../../../capabilities/opening/exclusive-openable-group/types/exclusive-openable-group-options.type.js";

/** @description Creates independent exclusive opening groups within borrowed component lifetimes. */
export interface ExclusiveOpeningApi {
  /**
   * @description Captures fixed group membership and establishes the initial open key.
   * @remarks Failed setup retires its acquired work and preserves the borrowed scope.
   * @param scope - The active lifetime and cleanup owner.
   * @param options - The member keys and optional initial opening.
   * @returns An independent group bound to the supplied scope.
   */
  readonly create: (scope: ComponentScope, options: ExclusiveOpenableGroupOptionsType) => ExclusiveOpenableGroup;
}

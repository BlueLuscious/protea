import type { ComponentScope } from "@luscious-garden/protea-core";
import type { MultipleOpenableGroup } from "./multiple-openable-group.contract.js";
import type { MultipleOpenableGroupOptionsType } from "../types/multiple-openable-group-options.type.js";

/** @description Creates a multiple opening group on a borrowed scope. */
export interface MultipleOpeningApi {
  /**
   * @description Creates a multiple opening group that borrows the supplied active scope.
   * @param scope - The caller-owned lifetime and release registration authority.
   * @param options - Fixed membership and the initial open keys.
   * @returns An independent group that retains its final committed snapshot.
   */
  readonly create: (scope: ComponentScope, options: MultipleOpenableGroupOptionsType) => MultipleOpenableGroup;
}

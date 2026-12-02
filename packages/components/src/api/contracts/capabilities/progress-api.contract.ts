import type { ComponentScope } from "@luscious-garden/protea-core";
import type { Progressible } from "../../../capabilities/progressible/contracts/progressible.contract.js";
import type { ProgressibleOptionsType } from "../../../capabilities/progressible/types/progressible-options.type.js";

/** @description Creates independent determinate measurements within borrowed component lifetimes. */
export interface ProgressApi {
  /**
   * @description Captures a fixed total and registers observation cleanup.
   * @param scope - The active lifetime and cleanup owner.
   * @param options - The range and optional initial value.
   * @returns A new measurement sharing the supplied scope's lifetime.
   */
  readonly create: (scope: ComponentScope, options: ProgressibleOptionsType) => Progressible;
}

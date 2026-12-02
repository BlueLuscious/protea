import type { ComponentScope } from "@luscious-garden/protea-core";
import { Opening } from "../../../capabilities/opening/openable/api/opening.api.js";
import type { Openable } from "../../../capabilities/opening/openable/contracts/openable.contract.js";
import type { SidebarOptionsType } from "../types/sidebar-options.type.js";

/** @description The internal Sidebar model that composes logical opening through Opening. */
export class SidebarModel {
  /** @description The capability that reads openness, requests changes and observes commitments. */
  readonly opening: Openable;

  /**
   * @description Initialises the Sidebar model on the supplied scope.
   * @remarks Opening manages the connection when the state authority is external.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - The logical opening configuration. The control mode is required.
   */
  constructor(scope: ComponentScope, options: SidebarOptionsType) {
    this.opening = Opening.create(scope, options);
  }
}

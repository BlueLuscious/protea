import type { ComponentScope } from "@luscious-garden/protea-core";
import { Checking } from "../../../capabilities/checkable/api/checking.api.js";
import type { Checkable } from "../../../capabilities/checkable/contracts/checkable.contract.js";
import type { SwitchOptionsType } from "../types/switch-options.type.js";

/** @description The internal Switch model that composes checked state through Checking. */
export class SwitchModel {
  /** @description The capability that reads checked state, requests changes and observes commitments. */
  readonly checking: Checkable;

  /**
   * @description Initialises the Switch model on the supplied scope.
   * @remarks Checking manages the connection when the state authority is external.
   * @param scope - The active scope supplied by Core for this instance.
   * @param options - The checked-state configuration. The control mode is required.
   */
  constructor(scope: ComponentScope, options: SwitchOptionsType) {
    this.checking = Checking.create(scope, options);
  }
}

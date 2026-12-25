import type { ComponentFactoryApi } from "../../../../shared/contracts/component-factory-api.contract.js";
import type { DialogOptionsType } from "../types/dialog-options.type.js";
import type { DialogInstance } from "./dialog-instance.contract.js";

/** @description Creates independent Dialog instances with application-defined completion payloads. */
export interface DialogApi extends ComponentFactoryApi<DialogInstance<unknown>, [options?: DialogOptionsType]> {
  /**
   * @description Creates an initially closed Dialog on its own lifetime.
   * @typeParam Value - The payload supplied on completion, defaulting to void.
   * @param options - Optional synchronous cancellation policy.
   * @returns The constructed Dialog instance.
   */
  readonly create: <Value = void>(options?: DialogOptionsType) => DialogInstance<Value>;
}

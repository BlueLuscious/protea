import { Component } from "@luscious-garden/protea-core";
import type { DialogApi } from "./primary/contracts/dialog-api.contract.js";
import { DialogComponent } from "./primary/runtime/dialog.component.js";
import type { DialogOptionsType } from "./primary/types/dialog-options.type.js";

/** @description Immutable public API for creating independent Dialog instances. */
export const Dialog = Object.freeze({
  /**
   * @description Creates an independent, initially closed Dialog on a Core-owned scope.
   * @typeParam Value - The application payload supplied on successful completion.
   * @param options - Optional synchronous cancellation policy.
   * @returns The Dialog component with its own lifetime.
   */
  create<Value = void>(options?: DialogOptionsType): DialogComponent<Value> {
    return Component.create(DialogComponent<Value>, options);
  },
} satisfies DialogApi);

export { DialogComponent } from "./primary/runtime/dialog.component.js";
export type { DialogApi } from "./primary/contracts/dialog-api.contract.js";
export type { DialogInstance } from "./primary/contracts/dialog-instance.contract.js";
export type { DialogOpenChangeType } from "./primary/types/dialog-open-change.type.js";
export type { DialogOptionsType } from "./primary/types/dialog-options.type.js";
export type { DialogOutcomeType } from "./primary/types/dialog-outcome.type.js";

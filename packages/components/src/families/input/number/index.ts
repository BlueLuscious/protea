import { Component } from "@luscious-garden/protea-core";
import type { NumberInputApi } from "./contracts/number-input-api.contract.js";
import { NumberInputComponent } from "./runtime/number-input.component.js";
import type { NumberInputOptionsType } from "./types/number-input-options.type.js";

/** @description Immutable public API for creating independent NumberInput instances. */
export const NumberInput = Object.freeze({
  /**
   * @description Creates an independent NumberInput on a Core-owned scope.
   * @param options - The required initial value and optional domain and sign.
   * @returns The active NumberInput component with its own lifetime.
   */
  create(options: NumberInputOptionsType): NumberInputComponent {
    return Component.create(NumberInputComponent, options);
  },
} satisfies NumberInputApi);

export { NumberInputComponent } from "./runtime/number-input.component.js";
export type { NumberInputApi } from "./contracts/number-input-api.contract.js";
export type { NumberInputInstance } from "./contracts/number-input-instance.contract.js";
export type { NumberInputOptionsType } from "./types/number-input-options.type.js";
export type { NumberInputResultType } from "./types/number-input-result.type.js";
export type { NumberInputValueChangeType } from "./types/number-input-value-change.type.js";
export type { ConfirmedValueResultType } from "../../../capabilities/inputting/primary/types/confirmed-value-result.type.js";
export type { NumberDomainType } from "../shared/types/number-domain.type.js";
export type { NumberSignType } from "../shared/types/number-sign.type.js";

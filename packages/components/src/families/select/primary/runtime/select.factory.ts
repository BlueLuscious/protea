import type { SelectFactoryApi } from "../contracts/select-factory-api.contract.js";
import { Component } from "@luscious-garden/protea-core";
import { SelectComponent } from "./select.component.js";
import type { SelectOptionsType } from "../types/select-options.type.js";

/** @description Convenience factory for SelectComponent. */
export class SelectFactory {
  /** @description Prevents construction of the stateless factory. */
  private constructor() {}

  /**
   * @description Creates an independent Select on a Core-owned scope.
   * @param options - Fixed options and the selection authority.
   * @returns The active Select component with its own lifetime.
   */
  static readonly create = (options: SelectOptionsType): SelectComponent => {
    return Component.create(SelectComponent, options);
  };
}

Object.freeze(SelectFactory satisfies SelectFactoryApi);

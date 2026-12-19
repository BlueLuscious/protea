import type { ComponentScope } from "@luscious-garden/protea-core";
import type { ISelectSurface } from "../contracts/internal/select-surface.contract.js";
import type { SelectOption } from "../contracts/select-option.contract.js";
import type { SelectOptionsType } from "../types/select-options.type.js";
import { SelectState } from "./internal/select-state.js";

/** @description The Select model for fixed options and application-owned selection. */
export class SelectModel implements ISelectSurface {
  /** @description The private state and connection to the borrowed authority. */
  readonly #state: SelectState;
  /** @description Requests a listed value through the supplied authority. */
  readonly requestSelection: ISelectSurface["requestSelection"];
  /** @description Observes effective selection changes without an initial replay. */
  readonly subscribeSelectionChange: ISelectSurface["subscribeSelectionChange"];

  /**
   * @description Creates selection state on the supplied Core scope.
   * @remarks The state owns its subscription and the application retains the authority.
   * @param scope - The active scope supplied by Core.
   * @param options - The ordered options and borrowed selection authority.
   */
  constructor(scope: ComponentScope, options: SelectOptionsType) {
    this.#state = new SelectState(scope, options);
    this.requestSelection = this.#state.requestSelection.bind(this.#state);
    this.subscribeSelectionChange = this.#state.subscribeSelectionChange.bind(this.#state);
  }

  /**
   * @description Reads the captured option records.
   * @returns The frozen ordered options.
   */
  get options(): readonly SelectOption[] {
    return this.#state.options;
  }

  /**
   * @description Reads the effective selection.
   * @returns The last valid selection, retained after finalisation.
   */
  get selectedValue(): string {
    return this.#state.selectedValue;
  }
}

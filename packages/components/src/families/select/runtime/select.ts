import { Component, ComponentBase, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import type { SelectInstance } from "../contracts/select-instance.contract.js";
import type { SelectOption } from "../contracts/select-option.contract.js";
import type { SelectOptionsType } from "../types/select-options.type.js";
import { SelectState } from "./internal/select-state.js";

/** @description A Select component with fixed options and application-owned selection. */
export class Select extends ComponentBase<SelectOptionsType> implements SelectInstance {
  /** @description The shared logical identity of Select instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "select" });

  /**
   * @description Creates an independent Select instance with its own scope.
   * @param options - The ordered choices and application-owned authority.
   * @returns A new Select whose caller owns disposal.
   */
  static readonly create = (options: SelectOptionsType): Select => {
    return Component.create(Select, options);
  };

  /** @description The private state and connection to the borrowed authority. */
  readonly #state: SelectState;

  /** @description Requests a listed value through the supplied authority. */
  readonly requestSelection: SelectInstance["requestSelection"];

  /** @description Observes effective selection changes without an initial replay. */
  readonly subscribeSelectionChange: SelectInstance["subscribeSelectionChange"];

  /**
   * @description Creates selection state on the supplied Core scope.
   * @remarks The state owns its subscription and the application retains the authority.
   * @param context - The instance scope, ordered options and borrowed selection authority.
   */
  constructor(context: ComponentContext<SelectOptionsType>) {
    super(context);

    const { scope, options } = context;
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

Object.freeze(Select);

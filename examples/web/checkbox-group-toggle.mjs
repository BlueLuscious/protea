import { componentLifecycleStates } from "@luscious-garden/protea-core";
import { SelectionConnection } from "./selection-connection.mjs";

/** @description Projects and changes the enabled membership of a group through one native checkbox. */
export class CheckboxGroupToggle {
  /** @description The borrowed native group action. */
  #control;
  /** @description The borrowed owner of the full membership. */
  #model;
  /** @description The fixed subset affected by this action. */
  #enabled;
  /** @description The owned native listener and model observation. */
  #connection;
  /** @description Whether a native request is already evaluating policy or committing. */
  #requesting = false;

  /**
   * @description Connects a labelled checkbox to one model's fixed set of enabled choices.
   * @remarks Checked and indeterminate always derive from the committed set. The action
   * changes all enabled members at once and preserves checked disabled members.
   * @param {HTMLInputElement} control - The native group checkbox.
   * @param {import("@luscious-garden/protea-components/select/multiple").MultipleSelectInstance} model - The borrowed membership model.
   * @param {() => boolean} canChange - The application's synchronous policy for the group action.
   */
  constructor(control, model, canChange) {
    if (!(control instanceof HTMLInputElement) || control.type !== "checkbox" || typeof canChange !== "function") {
      throw new TypeError("The group toggle requires a native checkbox and a request policy.");
    }

    this.#control = control;
    this.#model = model;
    this.#enabled = new Set(model.options.filter(({ disabled }) => !disabled).map(({ value }) => value));
    this.#connection = new SelectionConnection(control, model, {
      read: () => model.selectedValues,
      project: (values) => this.#project(values),
      request: () => this.#request(canChange),
      subscribe: (listener) => model.subscribeSelectionChange(listener),
    });
  }

  /**
   * @description Exposes the owned connection's detach operation.
   * @returns {() => void} An idempotent release that preserves the borrowed model.
   */
  get detach() {
    return this.#connection.detach;
  }

  /**
   * @description Requests the native checked intent as one membership replacement.
   * @remarks Capture the intent before calling policy. An ended connection ignores its outcome.
   * @param {() => boolean} canChange - The application's group action policy.
   * @returns {void} No value.
   */
  #request(canChange) {
    if (this.#requesting || this.#enabled.size === 0 || this.#control.matches(":disabled")) {
      return;
    }

    const checked = this.#control.checked;
    this.#requesting = true;
    try {
      if (!canChange() || this.#connection.lifecycle !== componentLifecycleStates.active ||
        this.#model.lifecycle !== componentLifecycleStates.active) {
        return;
      }

      const retained = this.#model.selectedValues.filter((value) => !this.#enabled.has(value));
      this.#model.requestSelection(checked ? [...retained, ...this.#enabled] : retained);
    } finally {
      this.#requesting = false;
    }
  }

  /**
   * @description Projects none, some or all of the enabled choices through native checkbox properties.
   * @param {readonly string[]} values - The committed group snapshot, including any disabled members.
   * @returns {void} No value.
   */
  #project(values) {
    let selected = 0;
    for (const value of values) {
      if (this.#enabled.has(value)) {
        selected++;
      }
    }

    const disabled = this.#enabled.size === 0;
    const checked = !disabled && selected === this.#enabled.size;
    this.#control.checked = checked;
    this.#control.indeterminate = selected > 0 && !checked;
    this.#control.disabled = disabled;
  }
}

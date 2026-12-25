import { componentLifecycleStates } from "@luscious-garden/protea-core";
import { SelectionConnection } from "./selection-connection.mjs";
import { SelectControlOptions } from "./select-control-options.mjs";

/**
 * @description Projects a borrowed Select onto a native single-choice control.
 * @remarks Reconciles the native value after each change. An empty native selection restores
 * the model's required value.
 * @param {HTMLSelectElement} control - The caller's labelled select with corresponding choices.
 * @param {import("@luscious-garden/protea-components/select").SelectInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the listener and observation.
 */
export function bindSelect(control, model) {
  if (!(control instanceof HTMLSelectElement) || control.multiple ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new Error("The Select binding requires a single-choice control and a live model.");
  }

  const native = new SelectControlOptions(control);
  native.requireMatch(model.options);

  return new SelectionConnection(control, model, {
    read: () => model.selectedValue,
    project: (value) => native.projectValue(value),
    request() {
      const value = native.selectedValue;
      if (value !== "") {
        model.requestSelection(value);
      }
    },
    subscribe: (listener) => model.subscribeSelectionChange(listener),
  }).detach;
}

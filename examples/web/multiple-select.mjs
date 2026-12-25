import { componentLifecycleStates } from "@luscious-garden/protea-core";
import { SelectionConnection } from "./selection-connection.mjs";
import { SelectControlOptions } from "./select-control-options.mjs";

/**
 * @description Connects a borrowed MultipleSelect to a native multiple-choice control.
 * @remarks The fixed option catalogue matches the host control, including group availability.
 * Each native change proposes the whole selected set and then reconciles from model state.
 * @param {HTMLSelectElement} control - The caller's labelled multiple-select control.
 * @param {import("@luscious-garden/protea-components/select/multiple").MultipleSelectInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the listener and observation.
 */
export function bindMultipleSelect(control, model) {
  if (!(control instanceof HTMLSelectElement) || !control.multiple ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new Error("The MultipleSelect binding requires a multiple-choice control and a live model.");
  }

  const native = new SelectControlOptions(control);
  native.requireMatch(model.options);

  return new SelectionConnection(control, model, {
    read: () => model.selectedValues,
    project: (values) => native.projectValues(values),
    request: () => model.requestSelection(native.selectedValues),
    subscribe: (listener) => model.subscribeSelectionChange(listener),
  }).detach;
}

import { Scope } from "@luscious-garden/protea-core";
import { NumberInputFactory } from "@luscious-garden/protea-components/input/number";
import { bindNumberInput } from "./number-input.mjs";

/**
 * @description Owns the inventory adjustment model and displays its confirmed value.
 * @remarks The supplied markup defines the application's range. The page owns the case scope
 * and its model, binding and output subscription.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The active page owner.
 * @returns No value.
 */
export function mountInventoryAdjustment(lifetime) {
  const control = document.getElementById("inventory-adjustment");
  const applyControl = document.getElementById("apply-adjustment");
  const cancelControl = document.getElementById("cancel-adjustment");
  const feedback = document.getElementById("inventory-adjustment-feedback");
  const confirmed = document.getElementById("confirmed-adjustment");

  if (!(confirmed instanceof HTMLOutputElement)) {
    throw new TypeError("The inventory adjustment requires its confirmed value output.");
  }

  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  function projectConfirmation(value) {
    confirmed.value = `Confirmed adjustment: ${value}`;
  }

  const model = NumberInputFactory.create({ initialValue: 4 });
  scope.addCleanup(model.dispose);
  scope.addCleanup(bindNumberInput(control, applyControl, cancelControl, feedback, model));
  scope.addCleanup(model.subscribeValueChange(({ current }) => projectConfirmation(current)));

  projectConfirmation(model.value);
}

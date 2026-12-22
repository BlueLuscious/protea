import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { ToggleButton } from "@luscious-garden/protea-components/button/toggle";
import { bindToggleButton } from "./toggle-button.mjs";

/**
 * @description Connects the notes filter and its availability control to a page-owned ToggleButton.
 * @remarks The page owns case detachment and model disposal. The example owns the list and
 * filtering rule, and the native binding projects pressed state and availability.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountFavourites(lifetime) {
  const control = document.getElementById("filter-favourites");
  const disableElement = document.getElementById("disable-favourites-filter");
  const list = document.getElementById("filter-notes-list");

  if (!(control instanceof HTMLButtonElement) || !(disableElement instanceof HTMLInputElement) ||
    disableElement.type !== "checkbox" || !(list instanceof HTMLUListElement)) {
    throw new TypeError("The favourites filter requires its native button, checkbox and list.");
  }

  const disableControl = disableElement;
  const notes = list.querySelectorAll("li");
  const connection = Scope.create();
  lifetime.addCleanup(connection.dispose);

  const model = ToggleButton.create({ initialDisabled: disableControl.checked });
  lifetime.addCleanup(model.dispose);

  /** @param {boolean} favouritesOnly */
  function projectFilter(favouritesOnly) {
    if (connection.lifecycle === componentLifecycleStates.active) {
      for (const note of notes) {
        note.hidden = favouritesOnly && !note.hasAttribute("data-favourite");
      }
    }
  }

  function changeAvailability() {
    if (connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active) {
      model.setDisabled(disableControl.checked);
    }
  }

  connection.addCleanup(bindToggleButton(control, model));
  connection.addCleanup(model.subscribePressedChange(({ current }) => projectFilter(current)));
  connection.addCleanup(() => disableControl.removeEventListener("change", changeAvailability));
  disableControl.addEventListener("change", changeAvailability);

  projectFilter(model.isPressed);
}

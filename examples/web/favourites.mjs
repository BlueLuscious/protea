import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { ToggleButtonFactory } from "@luscious-garden/protea-components/button/toggle";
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
  const disableControl = document.getElementById("disable-favourites-filter");
  const list = document.getElementById("filter-notes-list");

  if (!(control instanceof HTMLButtonElement) || !(disableControl instanceof HTMLInputElement) ||
    disableControl.type !== "checkbox" || !(list instanceof HTMLUListElement)) {
    throw new TypeError("The favourites filter requires its native button, checkbox and list.");
  }

  const notes = list.querySelectorAll("li");
  const connection = Scope.create();
  lifetime.addCleanup(connection.dispose);

  const model = ToggleButtonFactory.create({ initialDisabled: disableControl.checked });
  lifetime.addCleanup(model.dispose);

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

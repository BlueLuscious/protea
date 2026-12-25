import { Scope } from "@luscious-garden/protea-core";
import { MultipleSelect } from "@luscious-garden/protea-components/select/multiple";
import { CheckboxGroupControl } from "./checkbox-group-control.mjs";
import { CheckboxGroupToggle } from "./checkbox-group-toggle.mjs";

/**
 * @description Owns the notification topics selection and connects its native checkbox group.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The owning page.
 * @param {AddEventListenerOptions} listenerOptions - The page's listener release options.
 * @returns {void} No value.
 */
export function mountNotificationTopics(lifetime, listenerOptions) {
  const fieldset = document.getElementById("notification-topics");
  const output = document.getElementById("notification-topics-selection");
  const useRecommended = document.getElementById("use-recommended-topics");
  const toggleAll = document.getElementById("toggle-all-topics");
  const refuseBulk = document.getElementById("refuse-bulk-topic-changes");
  if (!(fieldset instanceof HTMLFieldSetElement) || !(output instanceof HTMLOutputElement) ||
    !(useRecommended instanceof HTMLButtonElement) || !(toggleAll instanceof HTMLInputElement) ||
    !(refuseBulk instanceof HTMLInputElement) || refuseBulk.type !== "checkbox") {
    throw new TypeError("The notification topics example requires its native group, action and output.");
  }

  const connections = Scope.create();
  lifetime.addCleanup(connections.dispose);

  const control = new CheckboxGroupControl(fieldset);
  const model = MultipleSelect.create({ options: control.options, initialSelectedValues: control.selectedValues });
  lifetime.addCleanup(model.dispose);

  /** @param {readonly string[]} values - The committed membership in catalogue order. */
  const project = (values) => {
    const labels = values.map((value) => control.labelFor(value));
    output.value = `Notification topics: ${labels.length === 0 ? "None" : labels.join(", ")}.`;
  };

  connections.addCleanup(control.connect(model));
  connections.addCleanup(new CheckboxGroupToggle(toggleAll, model, () => !refuseBulk.checked).detach);
  connections.addCleanup(model.subscribeSelectionChange(({ current }) => project(current)));
  project(model.selectedValues);

  useRecommended.addEventListener("click", () => model.requestSelection(["release", "security"]), listenerOptions);
}

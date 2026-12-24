import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { RadioGroup } from "@luscious-garden/protea-components/radio-group";

/**
 * @description Connects a borrowed RadioGroup to a fixed set of native radios.
 * @remarks The host supplies the fieldset, native group name and labels. The binding projects
 * availability and the committed checked state, including after a refused or failed request.
 * @param {HTMLFieldSetElement} group - The labelled fieldset with radios in model order.
 * @param {import("@luscious-garden/protea-components/radio-group").RadioGroupInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the native listener and model observation.
 */
export function bindRadioGroup(group, model) {
  if (!(group instanceof HTMLFieldSetElement) || model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The RadioGroup binding requires a native fieldset and a live model.");
  }

  const radios = Array.from(group.querySelectorAll("input")).filter((radio) => radio.type === "radio");
  const first = radios[0];
  if (!first?.name || radios.length !== model.choices.length) {
    throw new TypeError("The fieldset requires one named radio for each model choice.");
  }

  const entries = model.choices.map(({ key, disabled }, index) => {
    const radio = radios[index];
    if (!radio || radio.value !== key || radio.name !== first.name || radio.form !== first.form) {
      throw new TypeError("The radios must match the ordered choice keys and share a name and form owner.");
    }

    return { key, radio, disabled: disabled ?? false };
  });
  const connection = Scope.create();

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  function projectSelection() {
    if (!isLive()) {
      return;
    }

    const selectedKey = model.selectedKey;
    for (const { key, radio } of entries) {
      const checked = key === selectedKey;
      if (radio.checked !== checked) {
        radio.checked = checked;
      }
    }
  }

  /** @param {Event} event - The native radio change event. */
  function requestChange(event) {
    const entry = entries.find(({ radio }) => radio === event.target);
    if (!isLive() || !entry?.radio.checked) {
      return;
    }

    try {
      model.requestSelection(entry.key);
    } catch (error) {
      try {
        projectSelection();
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The RadioGroup request and state projection failed.");
      }
      throw error;
    }

    projectSelection();
  }

  try {
    connection.addCleanup(model.subscribeSelectionChange(projectSelection));
    for (const { radio, disabled } of entries) {
      radio.disabled = disabled;
    }

    projectSelection();
    if (!isLive()) {
      throw new Error("The RadioGroup model ended during binding.");
    }

    connection.addCleanup(() => group.removeEventListener("change", requestChange));
    group.addEventListener("change", requestChange);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The RadioGroup binding failed to connect and release its resources.");
    }

    throw error;
  }
}

/**
 * @description Owns the note-order preference and projects the selected label as a status.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountNoteOrder(lifetime) {
  const group = document.getElementById("note-order");
  const outputElement = document.getElementById("note-order-selection");
  if (!(group instanceof HTMLFieldSetElement) || !(outputElement instanceof HTMLOutputElement)) {
    throw new TypeError("The note order example requires its native fieldset and output.");
  }

  const output = outputElement;
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);
  /** @type {(() => void) | undefined} */
  let detach;
  /** @type {(() => void) | undefined} */
  let release;
  scope.addCleanup(() => detach?.());
  scope.addCleanup(() => release?.());

  const model = RadioGroup.create({
    choices: [{ key: "title" }, { key: "priority", disabled: true }, { key: "recent" }],
  });
  scope.addCleanup(model.dispose);

  const titles = new Map([
    ["title", "Title"],
    ["priority", "Priority"],
    ["recent", "Most recent"],
  ]);

  /** @param {string | null} key - The confirmed choice key, or null when unselected. */
  function projectConfirmation(key) {
    const label = key === null ? "No preference selected" : titles.get(key);
    output.value = `Note order: ${label}.`;
  }

  detach = bindRadioGroup(group, model);
  release = model.subscribeSelectionChange(({ current }) => projectConfirmation(current));
  projectConfirmation(model.selectedKey);
}

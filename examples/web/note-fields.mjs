import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { TextField } from "@luscious-garden/protea-components/text-field";
import { bindTextField } from "./text-field.mjs";

/**
 * @description Owns two independent TextFields and connects the note's native text controls.
 * @remarks The application owns the sample replacement. The bindings forward edits and project values.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountNoteFields(lifetime) {
  const titleControl = document.getElementById("note-title-input");
  const bodyControl = document.getElementById("note-body-input");
  const loadControl = document.getElementById("load-sample-note");

  if (!(titleControl instanceof HTMLInputElement) || titleControl.type !== "text" ||
    !(bodyControl instanceof HTMLTextAreaElement) || !(loadControl instanceof HTMLButtonElement)) {
    throw new TypeError("The note text fields require a text input, a textarea and a load button.");
  }

  const connection = Scope.create();
  lifetime.addCleanup(connection.dispose);

  const title = TextField.create();
  lifetime.addCleanup(title.dispose);
  const body = TextField.create();
  lifetime.addCleanup(body.dispose);

  function loadSample() {
    if (connection.lifecycle === componentLifecycleStates.active) {
      title.requestValue("Release notes");
      body.requestValue("Review the draft.\nShare the final version.");
    }
  }

  connection.addCleanup(bindTextField(titleControl, title));
  connection.addCleanup(bindTextField(bodyControl, body));
  connection.addCleanup(() => loadControl.removeEventListener("click", loadSample));
  loadControl.addEventListener("click", loadSample);
}

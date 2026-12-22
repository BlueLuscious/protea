import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { TextInputFactory } from "@luscious-garden/protea-components/input/text";
import { bindTextInput } from "./text-input.mjs";

/**
 * @description Owns two independent TextInput instances and connects the note's native text controls.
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

  const title = TextInputFactory.create();
  lifetime.addCleanup(title.dispose);
  const body = TextInputFactory.create();
  lifetime.addCleanup(body.dispose);

  function loadSample() {
    if (connection.lifecycle === componentLifecycleStates.active) {
      title.requestValue("Release notes");
      body.requestValue("Review the draft.\nShare the final version.");
    }
  }

  connection.addCleanup(bindTextInput(titleControl, title));
  connection.addCleanup(bindTextInput(bodyControl, body));
  connection.addCleanup(() => loadControl.removeEventListener("click", loadSample));
  loadControl.addEventListener("click", loadSample);
}

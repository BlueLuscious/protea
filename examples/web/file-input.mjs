import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/** @description The last reference number assigned to a native acquisition on this page. */
let lastReference = 0;

/**
 * @description Connects a native file chooser to a borrowed FileInput.
 * @remarks Each non-empty change proposes an ordered replacement from metadata, then the
 * chooser is reset for another acquisition. The binding never retains the native file handles.
 * Cancellation and empty native changes preserve the confirmed selection. The clear action
 * explicitly requests an empty selection. The caller owns the controls and model lifecycle.
 * @param {{ control: HTMLInputElement, clear: HTMLButtonElement, feedback: HTMLElement, selection: HTMLOListElement }} controls - The chooser, clear action and confirmed presentation.
 * @param {import("@luscious-garden/protea-components/input/file").FileInputInstance} model - The active file selection model.
 * @returns {() => void} An idempotent detach of the listeners and observation.
 */
export function bindFileInput({ control, clear, feedback, selection }, model) {
  if (!(control instanceof HTMLInputElement) || control.type !== "file" || !control.isConnected ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The file binding requires a connected native file input and a live model.");
  }

  const connection = Scope.create();

  function canUseChooser() {
    return connection.lifecycle === componentLifecycleStates.active && control.isConnected && control.type === "file";
  }

  function isLive() {
    return canUseChooser() && model.lifecycle === componentLifecycleStates.active;
  }

  /** @param {readonly import("@luscious-garden/protea-components/input/file").FileReference[]} files - The confirmed references. */
  function showSelection(files) {
    if (!isLive()) {
      return;
    }

    const document = selection.ownerDocument;
    const entries = document.createDocumentFragment();

    for (const { name } of files) {
      const entry = document.createElement("li");
      entry.textContent = name;
      entries.append(entry);
    }

    selection.replaceChildren(entries);
    feedback.textContent = files.length === 0 ? "No files confirmed."
      : files.length === 1 ? "1 file confirmed." : `${files.length} files confirmed.`;
  }

  function receiveSelection() {
    if (!isLive()) {
      return;
    }

    const files = control.files;
    if (!files?.length) {
      return;
    }

    try {
      const proposed = Array.from(files, ({ name, type, size, lastModified }) => ({
        id: `attachment-${++lastReference}`,
        name,
        type,
        size,
        lastModified,
      }));
      const result = model.requestSelection(proposed);
      if (result.status === "rejected" && isLive()) {
        feedback.textContent = "These files were not accepted. The confirmed selection is unchanged.";
      }
    } finally {
      if (canUseChooser()) {
        control.value = "";
      }
    }
  }

  try {
    const events = new AbortController();
    const options = { signal: events.signal };
    connection.addCleanup(() => events.abort());
    connection.addCleanup(model.subscribeSelectionChange(({ current }) => showSelection(current)));
    control.addEventListener("change", receiveSelection, options);
    control.addEventListener("cancel", () => {
      if (isLive()) {
        feedback.textContent = "Selection cancelled.";
      }
    }, options);
    clear.addEventListener("click", () => {
      if (!isLive()) {
        return;
      }

      const result = model.requestSelection([]);
      if (result.status === "unchanged") {
        showSelection(model.selection);
      }
    }, options);
    showSelection(model.selection);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The file input binding failed to connect and release its resources.");
    }

    throw error;
  }
}

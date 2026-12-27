import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { inputtableResultStatuses } from "@luscious-garden/protea-components/capabilities";

/**
 * @description Connects native colour editing to a borrowed ColourInput.
 * @remarks Apply confirms the draft recorded by a native edit event. An unobserved DOM
 * assignment may have been sanitised by the browser, so Apply restores the confirmed value in
 * that case. Cancel also restores it. The caller owns the supplied controls and model lifetime.
 * @param {{ control: HTMLInputElement, apply: HTMLButtonElement, cancel: HTMLButtonElement, feedback: HTMLElement }} controls - The native editor and its actions and feedback.
 * @param {import("@luscious-garden/protea-components/input/colour").ColourInputInstance} model - The active model.
 * @returns {() => void} An idempotent detach of the observation and native listeners.
 */
export function bindColourInput({ control, apply, cancel, feedback }, model) {
  if (!(control instanceof HTMLInputElement) || control.type !== "color" || !control.isConnected ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The colour binding requires a connected native colour input and a live model.");
  }

  const connection = Scope.create();
  /** @type {string | undefined} */
  let draft;

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active && control.isConnected;
  }

  /** @param {string} message */
  function setFeedback(message) {
    if (message) {
      control.setAttribute("aria-invalid", "true");
    } else {
      control.removeAttribute("aria-invalid");
    }

    if (feedback.textContent !== message) {
      feedback.textContent = message;
    }
  }

  /** @param {string} value */
  function projectValue(value) {
    if (!isLive()) {
      return;
    }

    if (control.value !== value) {
      control.value = value;
    }
    if (control.value !== value) {
      throw new RangeError("The native colour input cannot represent the confirmed value.");
    }

    draft = undefined;
    setFeedback("");
  }

  function captureDraft() {
    if (isLive()) {
      draft = control.value;
      setFeedback("");
    }
  }

  function applyDraft() {
    if (!isLive()) {
      return;
    }

    if (draft !== control.value) {
      projectValue(model.value);
      return;
    }
    if (!control.validity.valid) {
      setFeedback(control.validationMessage);
      return;
    }

    const { status } = model.requestValue(draft);
    if (!isLive()) {
      return;
    }

    if (status === inputtableResultStatuses.rejected) {
      setFeedback("Choose an opaque sRGB colour.");
    } else if (status === inputtableResultStatuses.unchanged) {
      projectValue(model.value);
    }
  }

  try {
    const events = new AbortController();
    const options = { signal: events.signal };
    connection.addCleanup(() => events.abort());
    connection.addCleanup(model.subscribeValueChange(({ current }) => projectValue(current)));
    control.addEventListener("input", captureDraft, options);
    control.addEventListener("change", captureDraft, options);
    apply.addEventListener("click", applyDraft, options);
    cancel.addEventListener("click", () => projectValue(model.value), options);

    projectValue(model.value);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The colour input binding failed to connect and release its resources.");
    }

    throw error;
  }
}

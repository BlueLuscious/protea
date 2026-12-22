import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Projects a borrowed TextInput onto a native text input or textarea and forwards completed edits.
 * @remarks Validates representability before writing the view. Native composition owns intermediate
 * text and selection. The caller owns the model and the supplied element.
 * @param {HTMLInputElement | HTMLTextAreaElement} control - The caller's native text control.
 * @param {import("@luscious-garden/protea-components/input/text").TextInputInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the subscription and native listeners.
 */
export function bindTextInput(control, model) {
  const singleLine = control instanceof HTMLInputElement && control.type === "text";
  if ((!singleLine && !(control instanceof HTMLTextAreaElement)) ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The TextInput binding requires a native text control and a live model.");
  }

  /** @param {string} value */
  function requireRepresentable(value) {
    if (value.includes("\r") || (singleLine && value.includes("\n"))) {
      throw new RangeError("The native text control cannot represent the requested line endings.");
    }
  }

  requireRepresentable(model.value);

  const connection = Scope.create();
  let composing = false;

  function isConnected() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  /** @param {string} value */
  function projectValue(value) {
    if (!isConnected()) {
      return;
    }

    requireRepresentable(value);
    if (!composing && control.value !== value) {
      control.value = value;
    }
  }

  function requestCurrent() {
    if (!isConnected()) {
      return;
    }

    try {
      model.requestValue(control.value);
    } catch (error) {
      try {
        projectValue(model.value);
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The text request and value projection failed.");
      }

      throw error;
    }

    projectValue(model.value);
  }

  function startComposition() {
    if (isConnected()) {
      composing = true;
    }
  }

  function endComposition() {
    composing = false;
    requestCurrent();
  }

  /** @param {Event & { isComposing?: boolean }} event */
  function handleInput(event) {
    if (!composing && !event.isComposing) {
      requestCurrent();
    }
  }

  try {
    const events = new AbortController();
    const options = { signal: events.signal };
    connection.addCleanup(() => events.abort());
    connection.addCleanup(model.subscribeValueChange(({ current }) => projectValue(current)));
    control.addEventListener("compositionstart", startComposition, options);
    control.addEventListener("compositionend", endComposition, options);
    control.addEventListener("input", handleInput, options);

    projectValue(model.value);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The TextInput binding failed to connect and release its resources.");
    }

    throw error;
  }
}

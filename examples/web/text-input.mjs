import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/** @description Native input modes that expose a plain string for editing. */
const textInputTypes = new Set(["text", "search", "password", "email", "url", "tel"]);

/**
 * @description Connects a borrowed TextInput to a native string editor.
 * @remarks Checks native readback before writing the view. Native validity is independent of
 * confirmed text, and composition owns intermediate edits and selection. The caller owns the
 * model and the supplied element.
 * @param {HTMLInputElement | HTMLTextAreaElement} control - The caller's native text control.
 * @param {import("@luscious-garden/protea-components/input/text").TextInputInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the subscription and native listeners.
 * @throws {TypeError} If the control or model cannot be bound.
 * @throws {RangeError} If the control cannot represent the model's confirmed value.
 */
export function bindTextInput(control, model) {
  const input = control instanceof HTMLInputElement ? control : undefined;
  const supported = input ? textInputTypes.has(input.type) : control instanceof HTMLTextAreaElement;
  if (!supported || model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The TextInput binding requires a native text control and a live model.");
  }

  const projection = control.ownerDocument.createElement(input ? "input" : "textarea");

  /** @param {string} value */
  function requireRepresentable(value) {
    if (control.value === value) {
      return;
    }

    if (input && projection instanceof HTMLInputElement) {
      projection.type = input.type;
      projection.multiple = input.multiple;
    }

    try {
      projection.value = value;
      if (projection.value !== value) {
        throw new RangeError("The native text control cannot represent the confirmed value.");
      }
    } finally {
      projection.value = "";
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

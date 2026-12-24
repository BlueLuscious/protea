import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Connects a borrowed NumberInput to native draft and confirmation controls.
 * @remarks Apply validates the native draft before requesting a number. Cancel restores the
 * confirmed value. The caller owns the model, native constraints and supplied elements.
 * @param {HTMLInputElement} control - The native number input that owns editing.
 * @param {HTMLButtonElement} applyControl - The action that confirms the current draft.
 * @param {HTMLButtonElement} cancelControl - The action that discards the current draft.
 * @param {HTMLElement} feedback - The status element for invalid input.
 * @param {import("@luscious-garden/protea-components/input/number").NumberInputInstance} model - The active model.
 * @returns {() => void} An idempotent detach of the observation and native listeners.
 */
export function bindNumberInput(control, applyControl, cancelControl, feedback, model) {
  if (!(control instanceof HTMLInputElement) || control.type !== "number" ||
    !(applyControl instanceof HTMLButtonElement) || !(cancelControl instanceof HTMLButtonElement) ||
    !(feedback instanceof HTMLElement) || model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The NumberInput binding requires its native controls and a live model.");
  }

  const connection = Scope.create();

  function isConnected() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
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

  /** @param {number} value */
  function projectValue(value) {
    if (!isConnected()) {
      return;
    }

    const text = String(value);
    if (control.value !== text) {
      control.value = text;
    }

    setFeedback("");
  }

  function applyDraft() {
    if (!isConnected()) {
      return;
    }

    const validity = control.validity;
    if (validity.badInput) {
      setFeedback("Finish entering the adjustment as a whole number.");
      return;
    }

    if (validity.valueMissing) {
      setFeedback("Enter an adjustment.");
      return;
    }

    if (!validity.valid) {
      setFeedback(control.validationMessage);
      return;
    }

    const next = control.valueAsNumber;
    if (!Number.isSafeInteger(next)) {
      setFeedback("Enter a safe whole number.");
      return;
    }

    if (model.requestValue(next).status === "unchanged") {
      projectValue(model.value);
    }
  }

  try {
    const events = new AbortController();
    const options = { signal: events.signal };
    connection.addCleanup(() => events.abort());
    connection.addCleanup(model.subscribeValueChange(({ current }) => projectValue(current)));
    control.addEventListener("input", () => {
      if (isConnected()) {
        setFeedback("");
      }
    }, options);
    applyControl.addEventListener("click", applyDraft, options);
    cancelControl.addEventListener("click", () => projectValue(model.value), options);

    projectValue(model.value);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The NumberInput binding failed to connect and release its resources.");
    }

    throw error;
  }
}

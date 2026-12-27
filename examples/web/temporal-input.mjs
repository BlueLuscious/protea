import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Connects native date, time or local date-time editing to a borrowed confirmed value.
 * @remarks The browser owns the draft, including incomplete segments. Apply reads a complete
 * draft, Cancel restores the confirmed value, and Clear explicitly requests the empty value.
 * @param {{ input: HTMLInputElement, apply: HTMLButtonElement, cancel: HTMLButtonElement, clear: HTMLButtonElement, feedback: HTMLElement }} controls - The native editor and its actions and feedback.
 * @param {import("@luscious-garden/protea-components/capabilities/inputting").Inputtable<string> & import("@luscious-garden/protea-core").ComponentLifetime} model - The active temporal value owner.
 * @returns An idempotent detach of the observation and native listeners.
 */
export function bindTemporalInput({ input, apply, cancel, clear, feedback }, model) {
  if (!(input instanceof HTMLInputElement) || !input.isConnected ||
    (input.type !== "date" && input.type !== "time" && input.type !== "datetime-local") ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The temporal binding requires a connected native temporal input and a live model.");
  }

  const connection = Scope.create();
  const projection = input.ownerDocument.createElement("input");
  projection.type = input.type;

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active && input.isConnected;
  }

  /** @param {string} message */
  function setFeedback(message) {
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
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

    if (input.value !== value || input.validity.badInput) {
      projection.value = value;
      if (projection.type !== input.type || projection.value !== value) {
        throw new RangeError("The native temporal input cannot represent the confirmed value.");
      }

      input.value = value;
    }

    if (input.value !== value || input.validity.badInput) {
      throw new RangeError("The native temporal input cannot represent the confirmed value.");
    }

    setFeedback("");
  }

  /** @param {string} value */
  function requestValue(value) {
    const result = model.requestValue(value);
    if (!isLive()) {
      return;
    }

    if (result.status === "rejected") {
      setFeedback("This value is outside the supported format.");
    } else if (result.status === "unchanged") {
      projectValue(model.value);
    }
  }

  function applyDraft() {
    if (!isLive()) {
      return;
    }

    if (input.validity.badInput) {
      setFeedback("Finish entering the value or choose Clear.");
    } else if (input.value === "") {
      setFeedback("Enter a value or choose Clear.");
    } else if (!input.validity.valid) {
      setFeedback(input.validationMessage);
    } else {
      requestValue(input.value);
    }
  }

  try {
    const events = new AbortController();
    const options = { signal: events.signal };
    connection.addCleanup(() => events.abort());
    connection.addCleanup(model.subscribeValueChange(({ current }) => projectValue(current)));
    input.addEventListener("input", () => {
      if (isLive()) {
        setFeedback("");
      }
    }, options);
    apply.addEventListener("click", applyDraft, options);
    cancel.addEventListener("click", () => {
      if (isLive()) {
        projectValue(model.value);
      }
    }, options);
    clear.addEventListener("click", () => {
      if (isLive()) {
        requestValue("");
      }
    }, options);

    projectValue(model.value);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The temporal input binding failed to connect and release its resources.");
    }

    throw error;
  }
}

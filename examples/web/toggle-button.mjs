import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Projects a borrowed ToggleButton and forwards native clicks to its toggle request.
 * @remarks Native keyboard activation goes through the same click handler. The caller owns the
 * model, and detaching preserves the last projection and leaves the supplied control in place.
 * @param {HTMLButtonElement} control - The caller's native button.
 * @param {import("@luscious-garden/protea-components/button/toggle").ToggleButtonInstance} model - The live model.
 * @returns {() => void} An idempotent detach of the two subscriptions and the click listener.
 */
export function bindToggleButton(control, model) {
  if (!(control instanceof HTMLButtonElement) || control.type !== "button" ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The ToggleButton binding requires a native button and a live model.");
  }

  const connection = Scope.create();

  function isConnected() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  /** @param {boolean} pressed */
  function projectPressed(pressed) {
    if (isConnected()) {
      control.setAttribute("aria-pressed", String(pressed));
    }
  }

  /** @param {boolean} disabled */
  function projectDisabled(disabled) {
    if (isConnected()) {
      control.disabled = disabled;
    }
  }

  function requestToggle() {
    if (isConnected()) {
      model.toggle();
    }
  }

  try {
    connection.addCleanup(model.subscribePressedChange(({ current }) => projectPressed(current)));
    connection.addCleanup(model.subscribeDisabledChange(({ current }) => projectDisabled(current)));
    connection.addCleanup(() => control.removeEventListener("click", requestToggle));
    control.addEventListener("click", requestToggle);

    projectPressed(model.isPressed);
    projectDisabled(model.isDisabled);

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The ToggleButton binding failed to connect and release its resources.");
    }

    throw error;
  }
}

import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Projects borrowed checked state onto a native input and forwards its changes.
 * @remarks Reads back the effective value after input, including after a refusal or failure.
 * @param {HTMLInputElement} control - The caller's native checkbox input.
 * @param {import("@luscious-garden/protea-components/capabilities/checking").Checkable &
 * import("@luscious-garden/protea-core").ComponentLifetime} model - The live checked-state model.
 * @returns {() => void} An idempotent detach of the listener and subscription.
 */
export function bindCheckedInput(control, model) {
  if (!(control instanceof HTMLInputElement) || control.type !== "checkbox" ||
    model.lifecycle !== componentLifecycleStates.active) {
    throw new Error("The checked input binding requires a native checkbox and a live model.");
  }

  const connection = Scope.create();
  let mounted = false;

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  /** @param {boolean} isChecked */
  function projectChecked(isChecked) {
    if (isLive()) {
      control.checked = isChecked;
    }
  }

  function projectCurrent() {
    if (isLive()) {
      projectChecked(model.isChecked);
    }
  }

  function requestChange() {
    if (!mounted || !isLive()) {
      return;
    }

    try {
      model.requestChecked(control.checked);
    } catch (error) {
      try {
        projectCurrent();
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The checked input request and state projection failed.");
      }
      throw error;
    }

    projectCurrent();
  }

  try {
    connection.addCleanup(model.subscribeCheckedChange(({ current }) => projectChecked(current)));
    connection.addCleanup(() => control.removeEventListener("change", requestChange));
    control.addEventListener("change", requestChange);

    projectCurrent();
    if (!isLive()) {
      throw new Error("The checked input model ended during binding.");
    }

    mounted = true;

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The checked input binding failed to connect and release its resources.");
    }

    throw error;
  }
}

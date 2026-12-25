import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Connects native popover controls to borrowed logical opening.
 * @remarks Both buttons target the supplied popover. The invoker toggles and the nested
 * dismiss button closes. The host keeps the native invoker association when it projects
 * opening. Native changes that have already happened are read back without requesting them
 * again. Detaching preserves the model and last projection.
 * @param {{ invoker: HTMLButtonElement, dismiss: HTMLButtonElement, popover: HTMLElement }} controls -
 * The connected native popover and its declared buttons.
 * @param {import("@luscious-garden/protea-components/capabilities/opening").Openable} opening -
 * The borrowed opening capability.
 * @param {import("@luscious-garden/protea-core").ComponentLifetime} lifetime - The borrowed capability owner's lifetime.
 * @param {(isOpen: boolean) => void} reconcileNativeVisibility - Records already-effective native presence in the model's authority.
 * @returns {() => void} An idempotent detach of the native listeners and opening subscription.
 */
export function bindPopover({ invoker, dismiss, popover }, opening, lifetime, reconcileNativeVisibility) {
  if (!(invoker instanceof HTMLButtonElement) || !(dismiss instanceof HTMLButtonElement) ||
    !(popover instanceof HTMLElement) || !popover.isConnected || !invoker.isConnected ||
    !popover.contains(dismiss) || invoker.popoverTargetElement !== popover || invoker.popoverTargetAction !== "toggle" ||
    dismiss.popoverTargetElement !== popover || dismiss.popoverTargetAction !== "hide" ||
    (popover.popover !== "auto" && popover.popover !== "manual") ||
    typeof popover.showPopover !== "function" || typeof popover.hidePopover !== "function") {
    throw new TypeError("The popover binding requires connected automatic or manual popover controls.");
  }
  if (lifetime.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The popover binding requires an active opening owner.");
  }

  const connection = Scope.create();
  const mode = popover.popover;

  /** @type {(options: { source: HTMLElement }) => void} */
  const showPopover = popover.showPopover.bind(popover);

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      lifetime.lifecycle === componentLifecycleStates.active && invoker.isConnected &&
      popover.isConnected && popover.popover === mode;
  }

  function reconcileEffectiveVisibility() {
    if (!isLive()) {
      return;
    }

    const isOpen = opening.isOpen;
    if (!isLive()) {
      return;
    }

    const visible = popover.matches(":popover-open");
    if (visible !== isOpen) {
      reconcileNativeVisibility(visible);
    }
  }

  /** @param {boolean} isOpen */
  function projectVisibility(isOpen) {
    if (!isLive() || popover.matches(":popover-open") === isOpen) {
      return;
    }

    try {
      if (isOpen) {
        showPopover({ source: invoker });
      } else {
        popover.hidePopover();
      }
    } finally {
      if (isLive() && popover.matches(":popover-open") !== isOpen) {
        queueMicrotask(reconcileEffectiveVisibility);
      }
    }
  }

  /** @param {Event} event */
  function interceptClick(event) {
    if (!isLive() || !event.cancelable || event.defaultPrevented) {
      return false;
    }

    event.preventDefault();
    reconcileEffectiveVisibility();
    return isLive();
  }

  /** @param {Event} event */
  function requestToggle(event) {
    if (!interceptClick(event)) {
      return;
    }

    if (popover.matches(":popover-open")) {
      opening.close();
    } else {
      opening.open();
    }
  }

  /** @param {Event} event */
  function requestDismiss(event) {
    if (interceptClick(event)) {
      opening.close();
    }
  }

  /** @param {Event} event */
  function readNativeToggle(event) {
    if (event.target === popover) {
      reconcileEffectiveVisibility();
    }
  }

  try {
    connection.addCleanup(opening.subscribeOpenChange(({ current }) => projectVisibility(current)));
    connection.addCleanup(() => invoker.removeEventListener("click", requestToggle));
    invoker.addEventListener("click", requestToggle);
    connection.addCleanup(() => dismiss.removeEventListener("click", requestDismiss));
    dismiss.addEventListener("click", requestDismiss);
    connection.addCleanup(() => popover.removeEventListener("toggle", readNativeToggle));
    popover.addEventListener("toggle", readNativeToggle);

    projectVisibility(opening.isOpen);
    if (!isLive()) {
      throw new Error("The popover or its opening owner became unavailable during binding.");
    }

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The popover binding failed to connect and release its resources.");
    }

    throw error;
  }
}

import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Connects a native dialogue to borrowed logical opening and chooses the host mode on each open.
 * @remarks Starts with a connected, closed dialogue and a live model. The caller owns both
 * and reconciles a browser-completed closure through its own opening authority. The browser
 * performs focus handling for the selected mode. Detaching preserves the model and the view.
 * @param {HTMLDialogElement} dialog - The caller's native dialogue.
 * @param {import("@luscious-garden/protea-components/capabilities/opening").Openable & import("@luscious-garden/protea-core").ComponentLifetime} opening - The live opening model.
 * @param {() => void} reconcileNativeClose - Synchronously records an already-completed closure.
 * @param {() => boolean} [isModal] - Reads whether the next presentation is modal. Defaults to modal.
 * @returns {() => void} An idempotent detach of the connection's listeners and subscription.
 */
export function bindDialogue(dialog, opening, reconcileNativeClose, isModal = () => true) {
  if (!dialog.isConnected || dialog.open || opening.lifecycle !== componentLifecycleStates.active) {
    throw new Error("The dialogue binding requires a connected, closed dialogue and an active model.");
  }

  const connection = Scope.create();

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      opening.lifecycle === componentLifecycleStates.active && dialog.isConnected;
  }

  /** @param {boolean} isOpen */
  function projectOpenness(isOpen) {
    if (!isLive() || dialog.open === isOpen) {
      return;
    }

    if (!isOpen) {
      dialog.close();
      return;
    }

    const modal = isModal();
    const shouldOpen = isLive() && opening.isOpen;
    if (!shouldOpen || !isLive() || dialog.open) {
      return;
    }

    if (modal) {
      dialog.showModal();
    } else {
      dialog.show();
    }
  }

  /** @param {Event} event */
  function requestClose(event) {
    if (event.target === dialog && event.cancelable && !event.defaultPrevented && isLive() && dialog.open) {
      event.preventDefault();
      opening.close();
    }
  }

  /** @param {Event} event */
  function reconcileClosedView(event) {
    if (event.target !== dialog || !isLive() || dialog.open) {
      return;
    }

    const isOpen = opening.isOpen;
    if (isOpen && isLive() && !dialog.open) {
      reconcileNativeClose();
    }
  }

  try {
    connection.addCleanup(opening.subscribeOpenChange(({ current }) => projectOpenness(current)));
    connection.addCleanup(() => dialog.removeEventListener("cancel", requestClose));
    dialog.addEventListener("cancel", requestClose);
    connection.addCleanup(() => dialog.removeEventListener("close", reconcileClosedView));
    dialog.addEventListener("close", reconcileClosedView);

    projectOpenness(opening.isOpen);
    if (!isLive()) {
      throw new Error("The dialogue or its model became unavailable during binding.");
    }

    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The dialogue binding failed to connect and release its resources.");
    }

    throw error;
  }
}

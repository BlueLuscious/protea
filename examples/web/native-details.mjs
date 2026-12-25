import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Connects independent native details to a borrowed opening capability.
 * @remarks The caller supplies a plain summary label and keeps group membership out of this binding.
 * @param {HTMLDetailsElement} details - The connected native disclosure with its own summary.
 * @param {import("@luscious-garden/protea-components/capabilities/opening").Openable} opening - The borrowed opening capability.
 * @param {import("@luscious-garden/protea-core").ComponentLifetime} lifetime - The borrowed capability owner's lifetime.
 * @returns {() => void} An idempotent detach that keeps the last projection.
 */
export function bindNativeDetails(details, opening, lifetime) {
  if (!(details instanceof HTMLDetailsElement) || !details.isConnected || details.name !== "") {
    throw new TypeError("The native disclosure requires connected, independent details.");
  }

  const summary = details.firstElementChild;
  if (summary?.localName !== "summary" || lifetime.lifecycle !== componentLifecycleStates.active) {
    throw new TypeError("The native disclosure requires its own summary and an active opening owner.");
  }

  const connection = Scope.create();
  let mounted = false;

  function isLive() {
    return connection.lifecycle === componentLifecycleStates.active &&
      lifetime.lifecycle === componentLifecycleStates.active &&
      details.isConnected && details.name === "" && details.firstElementChild === summary;
  }

  /** @param {boolean} isOpen */
  function projectPresence(isOpen) {
    if (isLive() && details.open !== isOpen) {
      details.open = isOpen;
    }
  }

  function projectEffectivePresence() {
    if (isLive()) {
      projectPresence(opening.isOpen);
    }
  }

  /** @param {boolean} isOpen */
  function requestPresence(isOpen) {
    if (!isLive()) {
      return;
    }

    try {
      if (isOpen) {
        opening.open();
      } else {
        opening.close();
      }
    } catch (error) {
      try {
        projectEffectivePresence();
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The native disclosure request and state projection failed.");
      }

      throw error;
    }

    projectEffectivePresence();
  }

  /** @param {Event} event */
  function requestSummaryActivation(event) {
    if (!mounted || !isLive() || event.defaultPrevented || !event.cancelable) {
      return;
    }

    event.preventDefault();
    requestPresence(!opening.isOpen);
  }

  /** @param {Event} event */
  function reconcileNativeToggle(event) {
    if (!mounted || !isLive() || event.target !== details) {
      return;
    }

    const isOpen = opening.isOpen;
    if (isLive() && details.open !== isOpen) {
      requestPresence(details.open);
    }
  }

  try {
    connection.addCleanup(opening.subscribeOpenChange(({ current }) => projectPresence(current)));
    connection.addCleanup(() => summary.removeEventListener("click", requestSummaryActivation));
    summary.addEventListener("click", requestSummaryActivation);
    connection.addCleanup(() => details.removeEventListener("toggle", reconcileNativeToggle));
    details.addEventListener("toggle", reconcileNativeToggle);

    projectEffectivePresence();
    if (!isLive()) {
      throw new Error("The native disclosure or its opening owner became unavailable during binding.");
    }

    mounted = true;
    return connection.dispose;
  } catch (error) {
    try {
      connection.dispose();
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "The native disclosure failed to connect and release its resources.");
    }

    throw error;
  }
}

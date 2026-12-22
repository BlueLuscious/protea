import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { InputFactory } from "@luscious-garden/protea-components/input";

/**
 * @description Owns a generic Input model and connects its confirmed volume to a native range.
 * @remarks The connection releases the native input listener and model subscription before the
 * page disposes the owned model.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The active page owner.
 * @returns No value.
 */
export function mountVolume(lifetime) {
  const rangeElement = document.getElementById("volume-input");
  const outputElement = document.getElementById("confirmed-volume");

  if (!(rangeElement instanceof HTMLInputElement) || rangeElement.type !== "range" ||
    !(outputElement instanceof HTMLOutputElement)) {
    throw new TypeError("The volume example requires its native range and confirmed value output.");
  }

  const control = rangeElement;
  const confirmed = outputElement;
  const connection = Scope.create();
  lifetime.addCleanup(connection.dispose);

  /**
   * @description Admits a whole-number volume within the example's range.
   * @param {unknown} candidate - The proposed volume.
   * @returns {candidate is number} Whether the proposed volume is valid.
   */
  function acceptsVolume(candidate) {
    return typeof candidate === "number" && Number.isInteger(candidate) &&
      candidate >= 0 && candidate <= 100;
  }

  const model = InputFactory.create({
    initialValue: 50,
    accepts: acceptsVolume,
  });
  lifetime.addCleanup(model.dispose);

  function isConnected() {
    return connection.lifecycle === componentLifecycleStates.active &&
      model.lifecycle === componentLifecycleStates.active;
  }

  /**
   * @description Projects the confirmed value onto the native range and output.
   * @param {number} value - The confirmed volume.
   * @returns No value.
   */
  function projectVolume(value) {
    if (isConnected()) {
      const text = String(value);
      const message = `Confirmed volume: ${value}%`;

      if (control.value !== text) {
        control.value = text;
      }
      if (confirmed.value !== message) {
        confirmed.value = message;
      }
    }
  }

  function requestVolume() {
    if (!isConnected()) {
      return;
    }

    try {
      model.requestValue(control.valueAsNumber);
    } catch (error) {
      try {
        projectVolume(model.value);
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The volume request and value projection failed.");
      }

      throw error;
    }

    projectVolume(model.value);
  }

  connection.addCleanup(model.subscribeValueChange(({ current }) => projectVolume(current)));
  connection.addCleanup(() => control.removeEventListener("input", requestVolume));
  control.addEventListener("input", requestVolume);

  projectVolume(model.value);
}

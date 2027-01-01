import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { Meter } from "@luscious-garden/protea-components/capabilities/meter";

/** @description The inclusive percentage at which the application warns about storage usage. */
const storageWarningThreshold = 80;

/**
 * @description Connects an accepted storage measurement to a native meter and an application warning.
 * @remarks The case scope owns both subscriptions and the report form connection. The input
 * keeps drafts separate from the accepted reading, and Meter owns range validation.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountStorageMeter(lifetime) {
  const meterElement = document.getElementById("storage-meter");
  const readingElement = document.getElementById("storage-reading");
  const warningElement = document.getElementById("storage-warning");
  const draftElement = document.getElementById("storage-draft");
  const feedbackElement = document.getElementById("storage-feedback");
  const form = document.getElementById("storage-report");

  if (!(meterElement instanceof HTMLMeterElement) || !(readingElement instanceof HTMLElement) ||
    !(warningElement instanceof HTMLOutputElement) || !(draftElement instanceof HTMLInputElement) ||
    draftElement.type !== "number" || !(feedbackElement instanceof HTMLElement) || !(form instanceof HTMLFormElement)) {
    throw new TypeError("The storage example requires its native meter, report form and outputs.");
  }

  const meter = meterElement;
  const reading = readingElement;
  const warning = warningElement;
  const draft = draftElement;
  const feedback = feedbackElement;
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  const measurement = Meter.create(scope, { min: 0, max: 100, initialValue: 72 });

  /** @param {number} value - The storage reading accepted by Meter. */
  function projectReading(value) {
    meter.value = value;
    reading.textContent = `${value}% used`;
  }

  /** @param {number} value - The accepted percentage used to evaluate the application warning. */
  function projectWarning(value) {
    const message = value >= storageWarningThreshold
      ? `Storage warning: ${storageWarningThreshold}% or more used.`
      : `Storage usage is below ${storageWarningThreshold}%.`;

    if (warning.value !== message) {
      warning.value = message;
    }
  }

  /** @param {string} message - The report feedback, or empty text for a fresh draft. */
  function setFeedback(message) {
    if (message) {
      draft.setAttribute("aria-invalid", "true");
    } else {
      draft.removeAttribute("aria-invalid");
    }

    if (feedback.textContent !== message) {
      feedback.textContent = message;
    }
  }

  /** @param {SubmitEvent} event - The native form submission. */
  function submitReading(event) {
    event.preventDefault();
    if (scope.lifecycle !== componentLifecycleStates.active) {
      return;
    }

    const value = draft.valueAsNumber;
    if (Number.isNaN(value)) {
      setFeedback("Enter a storage percentage.");
      return;
    }

    try {
      measurement.report(value);
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }

      setFeedback(`Enter a percentage from ${measurement.min} to ${measurement.max}.`);
      return;
    }

    setFeedback("");
  }

  meter.min = measurement.min;
  meter.max = measurement.max;
  projectReading(measurement.value);
  projectWarning(measurement.value);

  scope.addCleanup(measurement.subscribeValueChange(({ current }) => projectReading(current)));
  scope.addCleanup(measurement.subscribeValueChange(({ current }) => projectWarning(current)));

  const events = new AbortController();
  scope.addCleanup(() => events.abort());
  form.addEventListener("submit", submitReading, { signal: events.signal });
  draft.addEventListener("input", () => setFeedback(""), { signal: events.signal });
}

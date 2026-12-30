import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { DecimalInput } from "@luscious-garden/protea-components/input/decimal";

/** @description The number of decimal places required by the amount workflow. */
const amountScale = 2;

/**
 * @description Pads a complete amount draft to the workflow's fixed scale when needed.
 * @remarks Draft preparation retains every entered digit. The model decides admission.
 * @param {string} draft - The host's unconfirmed text.
 * @returns The prepared decimal text or the draft for the model to evaluate.
 */
function prepareAmountDraft(draft) {
  const complete = /^(-?[0-9]+)(?:\.([0-9]+))?$/u.exec(draft);
  if (!complete) {
    return draft;
  }

  const [, whole, fraction = ""] = complete;

  return `${whole}.${fraction.padEnd(amountScale, "0")}`;
}

/**
 * @description Owns the fixed-scale decimal model and the native amount controls.
 * @remarks Only Apply attempts to confirm the draft. Cancel projects the last confirmed value.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The active page owner.
 * @returns No value.
 */
export function mountDecimalAmount(lifetime) {
  const amountInput = document.getElementById("decimal-amount");
  const apply = document.getElementById("apply-decimal-amount");
  const cancel = document.getElementById("cancel-decimal-amount");
  const amountFeedback = document.getElementById("decimal-amount-feedback");
  const amountOutput = document.getElementById("confirmed-decimal-amount");

  if (!(amountInput instanceof HTMLInputElement) || amountInput.type !== "text" ||
    !(apply instanceof HTMLButtonElement) || !(cancel instanceof HTMLButtonElement) ||
    !(amountFeedback instanceof HTMLElement) || !(amountOutput instanceof HTMLOutputElement)) {
    throw new TypeError("The exact decimal example requires its native controls and confirmed amount output.");
  }

  const input = amountInput;
  const feedback = amountFeedback;
  const output = amountOutput;
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);
  const model = DecimalInput.create({ initialValue: "9007199254740993.01", scale: amountScale });
  scope.addCleanup(model.dispose);

  /** @param {string} message - The current feedback, or empty text when there is none. */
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

  /** @param {string} value - The exact confirmed amount. */
  function projectValue(value) {
    if (scope.lifecycle !== componentLifecycleStates.active) {
      return;
    }

    if (input.value !== value) {
      input.value = value;
    }

    const confirmation = `Confirmed decimal amount: ${value}`;
    if (output.value !== confirmation) {
      output.value = confirmation;
    }

    setFeedback("");
  }

  function applyDraft() {
    if (scope.lifecycle !== componentLifecycleStates.active) {
      return;
    }

    if (input.validity.valueMissing) {
      setFeedback("Enter a decimal amount.");
      return;
    }

    let result;
    try {
      result = model.requestValue(prepareAmountDraft(input.value));
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }

      setFeedback("Enter a complete decimal amount with up to two decimal places.");
      return;
    }

    if (result.status === "unchanged") {
      projectValue(model.value);
    }
  }

  const events = new AbortController();
  const options = { signal: events.signal };
  scope.addCleanup(() => events.abort());
  scope.addCleanup(model.subscribeValueChange(({ current }) => projectValue(current)));
  input.addEventListener("input", () => setFeedback(""), options);
  apply.addEventListener("click", applyDraft, options);
  cancel.addEventListener("click", () => projectValue(model.value), options);

  projectValue(model.value);
}

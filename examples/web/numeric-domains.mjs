import { Scope } from "@luscious-garden/protea-core";
import { NumberInput } from "@luscious-garden/protea-components/input/number";
import { PositiveNumberInput } from "@luscious-garden/protea-components/input/positive-number";
import { bindNumberInput } from "./number-input.mjs";

/**
 * @description Owns the finite, positive and non-negative stock editors.
 * @remarks Each field confirms its own value. Its native markup owns editing and step constraints.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The active page owner.
 * @returns No value.
 */
export function mountNumericDomains(lifetime) {
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  const fields = [
    {
      id: "calibration-offset",
      label: "Confirmed calibration offset",
      create: () => NumberInput.create({ initialValue: -0.5 }),
      messages: {
        incomplete: "Finish entering the calibration offset.",
        empty: "Enter a calibration offset.",
        outOfDomain: "Enter a finite number.",
      },
    },
    {
      id: "sample-length",
      label: "Confirmed sample length",
      create: () => PositiveNumberInput.create({ initialValue: 1.5 }),
      messages: {
        incomplete: "Finish entering the sample length.",
        empty: "Enter a sample length.",
        outOfDomain: "Enter a length greater than zero.",
      },
    },
    {
      id: "available-stock",
      label: "Confirmed available stock",
      create: () => NumberInput.create({ initialValue: 2, domain: "safe-integer", sign: "non-negative" }),
      messages: {
        incomplete: "Finish entering the stock as a whole number.",
        empty: "Enter the available stock.",
        outOfDomain: "Enter a non-negative safe whole number.",
      },
    },
  ];

  for (const { id, label, create, messages } of fields) {
    const input = document.getElementById(id);
    const apply = document.getElementById(`apply-${id}`);
    const cancel = document.getElementById(`cancel-${id}`);
    const feedback = document.getElementById(`${id}-feedback`);
    const confirmed = document.getElementById(`confirmed-${id}`);

    if (!(input instanceof HTMLInputElement) || !(apply instanceof HTMLButtonElement) ||
      !(cancel instanceof HTMLButtonElement) || !(feedback instanceof HTMLElement) ||
      !(confirmed instanceof HTMLOutputElement)) {
      throw new TypeError("The numeric example requires its native controls and confirmed value outputs.");
    }

    const model = create();
    scope.addCleanup(model.dispose);
    scope.addCleanup(bindNumberInput(input, apply, cancel, feedback, model, messages));
    scope.addCleanup(model.subscribeValueChange(({ current }) => {
      confirmed.value = `${label}: ${current}`;
    }));

    confirmed.value = `${label}: ${model.value}`;
  }
}

import { Scope } from "@luscious-garden/protea-core";
import { DateInput } from "@luscious-garden/protea-components/input/date";
import { LocalDateTimeInput } from "@luscious-garden/protea-components/input/local-date-time";
import { TimeInput } from "@luscious-garden/protea-components/input/time";
import { bindTemporalInput } from "./temporal-input.mjs";

/**
 * @description Owns the schedule date, reminder time and local appointment examples.
 * @remarks Each control has its own confirmed value, native draft and connection.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The active page owner.
 * @returns No value.
 */
export function mountTemporalInputs(lifetime) {
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  const fields = [
    { id: "schedule-date", type: "date", create: DateInput.create, initialValue: "2024-02-29" },
    { id: "schedule-time", type: "time", create: TimeInput.create, initialValue: "09:30:15.25" },
    { id: "schedule-local-date-time", type: "datetime-local", create: LocalDateTimeInput.create, initialValue: "2024-02-29T14:30" },
  ];

  for (const { id, type, create, initialValue } of fields) {
    const input = document.getElementById(id);
    const apply = document.getElementById(`apply-${id}`);
    const cancel = document.getElementById(`cancel-${id}`);
    const clear = document.getElementById(`clear-${id}`);
    const feedback = document.getElementById(`${id}-feedback`);
    const confirmed = document.getElementById(`confirmed-${id}`);

    if (!(input instanceof HTMLInputElement) || input.type !== type ||
      !(apply instanceof HTMLButtonElement) || !(cancel instanceof HTMLButtonElement) ||
      !(clear instanceof HTMLButtonElement) || !(feedback instanceof HTMLElement) ||
      !(confirmed instanceof HTMLOutputElement)) {
      throw new TypeError("The temporal example requires its native controls and confirmed value outputs.");
    }

    const model = create({ initialValue });
    scope.addCleanup(model.dispose);
    scope.addCleanup(bindTemporalInput({ input, apply, cancel, clear, feedback }, model));
    scope.addCleanup(model.subscribeValueChange(({ current }) => {
      confirmed.value = current || "No confirmed value";
    }));

    confirmed.value = model.value || "No confirmed value";
  }
}

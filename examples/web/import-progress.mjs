import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { Button } from "@luscious-garden/protea-components/button";
import { DiscoverableProgress, progressReadingModes } from "@luscious-garden/protea-components/capabilities/progress/discoverable";
import { bindButton } from "./button.mjs";
import { SampleImport } from "./sample-import.mjs";

/**
 * @description Connects the sample import to a native action, progress bar and status.
 * @remarks The page owns the case scope. The case releases its own measurement and action connections.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountSampleImport(lifetime) {
  const actionElement = document.getElementById("import-action");
  const progressElement = document.getElementById("import-progress");
  const countElement = document.getElementById("import-count");
  const statusElement = document.getElementById("import-status");

  if (!(actionElement instanceof HTMLButtonElement) || !(progressElement instanceof HTMLProgressElement) ||
    !(countElement instanceof HTMLElement) || !(statusElement instanceof HTMLOutputElement)) {
    throw new TypeError("The sample import requires its action, progress bar, count and status.");
  }

  const control = actionElement;
  const progress = progressElement;
  const count = countElement;
  const status = statusElement;
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  const measurement = DiscoverableProgress.create(scope);
  const sample = new SampleImport(measurement);
  const button = Button.create();
  scope.addCleanup(button.dispose);

  /** @param {import("@luscious-garden/protea-components/capabilities/progress/discoverable").ProgressReadingType} reading */
  function projectReading(reading) {
    if (reading.mode === progressReadingModes.indeterminate) {
      progress.removeAttribute("value");
      count.textContent = "Total unknown";
      return;
    }

    progress.max = reading.total;
    progress.value = reading.value;
    count.textContent = `${reading.value} of ${reading.total}`;

    if (reading.value === reading.total) {
      control.textContent = "Finish import";
      status.value = "Import status: Ready to finish";
    } else if (status.value !== "Import status: Importing records") {
      control.textContent = "Import next batch";
      status.value = "Import status: Importing records";
    }
  }

  function advanceImport() {
    if (scope.lifecycle !== componentLifecycleStates.active) {
      return;
    }

    sample.advance();

    if (sample.isComplete) {
      status.value = "Import complete";
      button.setDisabled(true);
    }
  }

  projectReading(measurement.reading);

  scope.addCleanup(measurement.subscribeProgressChange(({ current }) => {
    if (scope.lifecycle === componentLifecycleStates.active) {
      projectReading(current);
    }
  }));
  scope.addCleanup(button.subscribeActivation(advanceImport));
  scope.addCleanup(bindButton(control, button));
}

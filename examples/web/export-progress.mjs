import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";
import { Button } from "@luscious-garden/protea-components/button";
import { Progress } from "@luscious-garden/protea-components/capabilities";
import { bindButton } from "./button.mjs";
import { SampleExport } from "./sample-export.mjs";

/**
 * @description Connects the sample export to the native action, progress bar and status.
 * @remarks The page owns the case scope, which releases the Button and its connections.
 * @param {import("@luscious-garden/protea-core").ComponentScope} lifetime - The page owner.
 * @returns No value.
 */
export function mountSampleExport(lifetime) {
  const actionElement = document.getElementById("export-action");
  const progressElement = document.getElementById("export-progress");
  const countElement = document.getElementById("export-count");
  const statusElement = document.getElementById("export-status");

  if (!(actionElement instanceof HTMLButtonElement) || !(progressElement instanceof HTMLProgressElement) ||
    !(countElement instanceof HTMLElement) || !(statusElement instanceof HTMLOutputElement)) {
    throw new TypeError("The sample export requires its action, progress bar, count and status.");
  }

  const control = actionElement;
  const progress = progressElement;
  const count = countElement;
  const status = statusElement;
  const scope = Scope.create();
  lifetime.addCleanup(scope.dispose);

  const measurement = Progress.create(scope, { total: 3 });
  const sample = new SampleExport(measurement);
  const button = Button.create();
  scope.addCleanup(button.dispose);

  /** @param {number} value */
  function projectMeasurement(value) {
    progress.value = value;
    count.textContent = `${value} of ${measurement.total}`;
  }

  /** @param {number} value */
  function projectStage(value) {
    if (sample.isComplete) {
      status.value = "Export complete";
      button.setDisabled(true);
    } else if (value === measurement.total) {
      control.textContent = "Finish export";
      status.value = "Export status: Ready to finish";
    } else if (status.value !== "Export status: Processing records") {
      status.value = "Export status: Processing records";
    }
  }

  /** @param {import("@luscious-garden/protea-components/capabilities/progress").ProgressibleChangeType} change */
  function projectAdvance({ current }) {
    if (scope.lifecycle === componentLifecycleStates.active) {
      projectMeasurement(current);
      projectStage(current);
    }
  }

  function advanceExport() {
    if (scope.lifecycle !== componentLifecycleStates.active) {
      return;
    }

    if (measurement.value === measurement.total) {
      sample.finish();
      projectStage(measurement.value);
    } else {
      sample.reportProcessed(measurement.value + 1);
    }
  }

  progress.max = measurement.total;
  projectMeasurement(measurement.value);

  scope.addCleanup(measurement.subscribeProgressChange(projectAdvance));
  scope.addCleanup(button.subscribeActivation(advanceExport));
  scope.addCleanup(bindButton(control, button));
}

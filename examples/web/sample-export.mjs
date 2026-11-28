/**
 * @description Defines record-count policy and finalisation for one simulated export.
 * @remarks A full measurement leaves the result pending until the export is finalised.
 */
export class SampleExport {
  /** @description The capability that owns the accepted measurement. */
  #measurement;

  /** @description Whether the finalisation step has succeeded. */
  #isComplete = false;

  /**
   * @description Creates an export that reports to the supplied measurement.
   * @param {import("@luscious-garden/protea-components/capabilities/progress").Progressible} measurement - The case's progress capability.
   */
  constructor(measurement) {
    this.#measurement = measurement;
  }

  /**
   * @description Reads the result of the application's finalisation step.
   * @returns {boolean} Whether finalisation has succeeded.
   */
  get isComplete() {
    return this.#isComplete;
  }

  /**
   * @description Validates and commits a processed record count.
   * @param {number} count - The count measured by the application.
   * @returns {import("@luscious-garden/protea-components/capabilities/progress").ProgressibleResultType} The measurement report outcome.
   * @throws {TypeError} The sample is not a number.
   * @throws {RangeError} The count is not an integer or decreases, or an active, idle report exceeds the total.
   */
  reportProcessed(count) {
    if (typeof count !== "number") {
      throw new TypeError("The processed record count must be a number.");
    }
    if (!Number.isInteger(count) || count < this.#measurement.value) {
      throw new RangeError("The processed record count must be an integer at least as large as the current count.");
    }
    return this.#measurement.report(count);
  }

  /**
   * @description Marks the simulated export as complete after all records are processed.
   * @returns No value.
   * @throws {Error} The records are still being processed.
   */
  finish() {
    if (this.#measurement.value !== this.#measurement.total) {
      throw new Error("Process all records before finishing the export.");
    }

    this.#isComplete = true;
  }
}

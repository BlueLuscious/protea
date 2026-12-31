import { progressReadingModes } from "@luscious-garden/protea-components/capabilities/progress/discoverable";

/** @description Simulates one import with deferred total discovery and a separate finalisation step. */
export class SampleImport {
  /** @description The total discovered when the simulated application inspects its records. */
  static #recordTotal = 120;
  /** @description The most records processed in one simulated batch. */
  static #batchSize = 30;
  /** @description The capability that owns the accepted measurement. */
  #measurement;
  /** @description Whether the import has been finalised. */
  #isComplete = false;

  /**
   * @description Creates the application operation for one import.
   * @param {import("@luscious-garden/protea-components/capabilities/progress/discoverable").DiscoverableProgressible} measurement - The import's progress measurement.
   */
  constructor(measurement) {
    this.#measurement = measurement;
  }

  /**
   * @description Reads the application's finalisation outcome.
   * @returns {boolean} Whether the import has completed.
   */
  get isComplete() {
    return this.#isComplete;
  }

  /**
   * @description Discovers the total, processes the next batch or finalises the import.
   * @remarks A full measurement leaves finalisation for a separate activation.
   * @returns No value.
   */
  advance() {
    if (this.#isComplete) {
      return;
    }

    const reading = this.#measurement.reading;

    if (reading.mode === progressReadingModes.indeterminate) {
      this.#measurement.discoverTotal(SampleImport.#recordTotal);
    } else if (reading.value < reading.total) {
      this.#measurement.report(Math.min(reading.value + SampleImport.#batchSize, reading.total));
    } else {
      this.#isComplete = true;
    }
  }
}

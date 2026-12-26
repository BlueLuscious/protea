import { ComponentBase, componentLifecycleStates, type ComponentContext, type ComponentIdentity } from "@luscious-garden/protea-core";
import { capabilityRejectionReasons } from "../../../../shared/constants/capability-rejection-reasons.constant.js";
import { operationResultStatuses } from "../../../../shared/constants/operation-result-statuses.constant.js";
import { ObservationListeners } from "../../../../shared/runtime/observation-listeners.js";
import { OptionsValidator } from "../../../../shared/runtime/options.validator.js";
import type { FileInputInstance } from "../contracts/file-input-instance.contract.js";
import type { FileReference } from "../contracts/file-reference.contract.js";
import type { FileInputOptionsType } from "../types/file-input-options.type.js";
import type { FileSelectionChangeType } from "../types/file-selection-change.type.js";
import type { FileSelectionResultType } from "../types/file-selection-result.type.js";
import { FileSelectionValidator } from "./internal/file-selection.validator.js";

/** @description Owns an ordered, atomic selection of portable file references. */
export class FileInputComponent extends ComponentBase<FileInputOptionsType | undefined> implements FileInputInstance {
  /** @description The shared logical identity of FileInput instances. */
  static readonly identity: ComponentIdentity = Object.freeze({ namespace: "protea", name: "file-input" });
  /** @description Whether the component accepts more than one reference. */
  readonly #multiple: boolean;
  /** @description The borrowed, synchronous admission policy captured from the options. */
  readonly #accepts: FileInputOptionsType["accepts"];
  /** @description Independent observers of the confirmed selection. */
  readonly #listeners: ObservationListeners<[FileSelectionChangeType]>;
  /** @description The last committed immutable selection. */
  #selection: readonly FileReference[] = Object.freeze([]);
  /** @description Whether validation or delivery occupies the component. */
  #busy = false;

  /**
   * @description Captures options and creates an initially empty selection.
   * @param context - The Core identity, scope and borrowed options.
   * @throws {TypeError} If the options, cardinality or policy have an invalid type.
   */
  constructor(context: ComponentContext<FileInputOptionsType | undefined>) {
    super(context);

    const { scope, options } = context;
    if (options !== undefined) {
      OptionsValidator.requireNonArrayObject(options, "FileInput options must be an object.");
    }

    const { multiple, accepts } = options ?? {};
    if (multiple !== undefined && typeof multiple !== "boolean") {
      throw new TypeError("FileInput multiple must be a boolean.");
    }
    if (accepts !== undefined && typeof accepts !== "function") {
      throw new TypeError("FileInput accepts must be a function.");
    }

    this.#multiple = multiple ?? false;
    this.#accepts = accepts;
    this.#listeners = new ObservationListeners(() => this.lifecycle === componentLifecycleStates.active);
    scope.addCleanup(() => this.#listeners.clear());
  }

  /**
   * @description Reads the confirmed ordered selection.
   * @returns The frozen metadata snapshot, retained after finalisation.
   */
  get selection(): readonly FileReference[] {
    return this.#selection;
  }

  /**
   * @description Replaces the selection atomically after validation and admission.
   * @remarks Every request occupies the component from capture through delivery. Disposal before
   * commitment prevents replacement. Observer failures propagate after commitment.
   * @param next - A proposal in the order to confirm, with an empty array clearing the selection.
   * @returns The normal selection request outcome.
   * @throws {TypeError} If the proposal or an admission result is malformed.
   * @throws {RangeError} If identifiers repeat or numeric metadata falls outside its domain.
   */
  readonly requestSelection = (next: readonly FileReference[]): FileSelectionResultType => {
    if (this.lifecycle !== componentLifecycleStates.active) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
    }
    if (this.#busy) {
      return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.busy };
    }

    this.#busy = true;
    try {
      const current = FileSelectionValidator.capture(next);
      if (this.lifecycle !== componentLifecycleStates.active) {
        return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
      }

      const admitted = this.#admits(current);
      if (this.lifecycle !== componentLifecycleStates.active) {
        return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.disposed };
      }
      if (!admitted) {
        return { status: operationResultStatuses.rejected, reason: capabilityRejectionReasons.denied };
      }
      if (this.#matchesSelection(current)) {
        return { status: operationResultStatuses.unchanged };
      }

      const previous = this.#selection;
      this.#selection = current;
      this.#listeners.deliver(Object.freeze({ previous, current }));

      return { status: operationResultStatuses.changed };
    } finally {
      this.#busy = false;
    }
  };

  /**
   * @description Registers an independent observer of later committed selections.
   * @param listener - Borrowed observer of the previous and current selections.
   * @returns An idempotent release for this registration.
   */
  readonly subscribeSelectionChange: FileInputInstance["subscribeSelectionChange"] = (listener) => {
    return this.#listeners.subscribe(listener);
  };

  /**
   * @description Checks cardinality and applies the policy in proposal order.
   * @param selection - The captured metadata, before commitment.
   * @returns Whether every reference passed admission while the component was live.
   * @throws {TypeError} If the policy returns a non-boolean.
   */
  #admits(selection: readonly FileReference[]): boolean {
    if (!this.#multiple && selection.length > 1) {
      return false;
    }

    const accepts = this.#accepts;
    if (accepts === undefined) {
      return true;
    }

    for (const file of selection) {
      const admitted = accepts(file);
      if (typeof admitted !== "boolean") {
        throw new TypeError("FileInput accepts must return a boolean.");
      }
      if (!admitted || this.lifecycle !== componentLifecycleStates.active) {
        return false;
      }
    }

    return true;
  }

  /**
   * @description Compares the proposed references with the confirmed selection in order.
   * @param selection - The admitted snapshot.
   * @returns Whether both snapshots contain equal metadata at every position.
   */
  #matchesSelection(selection: readonly FileReference[]): boolean {
    return selection.length === this.#selection.length &&
      selection.every((file, index) => {
        const previous = this.#selection[index];
        return previous !== undefined && previous.id === file.id && previous.name === file.name &&
          previous.type === file.type && previous.size === file.size && previous.lastModified === file.lastModified;
      });
  }
}

Object.freeze(FileInputComponent);

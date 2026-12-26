import { OptionsValidator } from "../../../../../shared/runtime/options.validator.js";
import type { FileReference } from "../../contracts/file-reference.contract.js";

/** @description Validates borrowed file references and prepares an owned selection snapshot. */
export class FileSelectionValidator {
  /**
   * @description Captures the supplied array and its distinct, ordered references.
   * @param input - Borrowed proposed references.
   * @returns One frozen array of frozen metadata records.
   * @throws {TypeError} If the array or a reference is malformed.
   * @throws {RangeError} If an identifier repeats or numeric metadata falls outside its domain.
   */
  static capture(input: readonly FileReference[]): readonly FileReference[] {
    if (!Array.isArray(input)) {
      throw new TypeError("FileInput selection must be an array of file references.");
    }

    const references: readonly FileReference[] = input;
    const length = references.length;
    if (!Number.isSafeInteger(length) || length < 0) {
      throw new TypeError("FileInput selection must have a valid array length.");
    }

    const captured: FileReference[] = [];
    const ids = new Set<string>();
    for (let index = 0; index < length; index++) {
      if (!Object.hasOwn(references, index)) {
        throw new TypeError("FileInput selection must contain a file reference at each position.");
      }

      const reference = FileSelectionValidator.#captureReference(references[index]);
      if (ids.has(reference.id)) {
        throw new RangeError("FileInput selection must contain distinct file identifiers.");
      }

      ids.add(reference.id);
      captured.push(reference);
    }

    return Object.freeze(captured);
  }

  /**
   * @description Reads each supported metadata property once and freezes its copy.
   * @param reference - Borrowed reference at the current position.
   * @returns One captured file reference.
   * @throws {TypeError} If the reference or a metadata type is invalid.
   * @throws {RangeError} If size or modification time falls outside its numeric domain.
   */
  static #captureReference(reference: FileReference | undefined): FileReference {
    OptionsValidator.requireNonArrayObject(reference, "Each FileInput reference must be an object.");

    const { id, name, type, size, lastModified } = reference;
    if (typeof id !== "string" || id.length === 0 || typeof name !== "string" || name.length === 0 ||
      typeof type !== "string" || typeof size !== "number" || typeof lastModified !== "number") {
      throw new TypeError("FileInput reference metadata has an invalid type or missing identifier or name.");
    }

    if (!Number.isSafeInteger(size) || size < 0 || !Number.isSafeInteger(lastModified)) {
      throw new RangeError("FileInput size must be a non-negative safe integer and modification time must be a safe integer.");
    }

    return Object.freeze({ id, name, type, size, lastModified });
  }
}

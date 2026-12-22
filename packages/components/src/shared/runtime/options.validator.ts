/** @description Validates the outer options container while leaving field validation to the domain. */
export class OptionsValidator {
  /**
   * @description Requires a non-null object, including an array.
   * @param value - The supplied options container.
   * @param message - The diagnostic supplied by the owning domain.
   * @returns No value.
   * @throws {TypeError} The supplied value is not an object.
   */
  static requireObject(value: unknown, message: string): asserts value is object {
    if (value === null || typeof value !== "object") {
      throw new TypeError(message);
    }
  }

  /**
   * @description Requires a non-null, non-array options object.
   * @param value - The supplied options container.
   * @param message - The diagnostic supplied by the owning domain.
   * @returns No value.
   * @throws {TypeError} The supplied value is null, an array or not an object.
   */
  static requireNonArrayObject(value: unknown, message: string): asserts value is object {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      throw new TypeError(message);
    }
  }
}

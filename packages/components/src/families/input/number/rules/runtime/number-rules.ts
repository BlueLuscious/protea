/** @description Checks numeric values independently of an input instance or host. */
export class NumberRules {
  /**
   * @description Checks whether the value is a finite primitive number.
   * @param value - The decoded candidate.
   * @returns Whether the candidate is a finite number.
   */
  static isFinite(value: unknown): boolean {
    return typeof value === "number" && Number.isFinite(value);
  }

  /**
   * @description Checks whether the value is a safe integer.
   * @param value - The decoded candidate.
   * @returns Whether the candidate is a safe integer.
   */
  static isSafeInteger(value: unknown): boolean {
    return typeof value === "number" && Number.isSafeInteger(value);
  }

  /**
   * @description Checks whether the value is finite and strictly greater than zero.
   * @param value - The decoded candidate.
   * @returns Whether the candidate is strictly positive.
   */
  static isPositive(value: unknown): boolean {
    return typeof value === "number" && Number.isFinite(value) && value > 0;
  }

  /**
   * @description Checks whether the value is finite and at least zero.
   * @param value - The decoded candidate.
   * @returns Whether the candidate is non-negative.
   */
  static isNonNegative(value: unknown): boolean {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
  }
}

Object.freeze(NumberRules);

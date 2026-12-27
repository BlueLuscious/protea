/** @description Validates and canonicalises a clock time with millisecond precision. */
export class TimeValueValidator {
  /** @description Captures a clock time with optional seconds and fractional seconds. */
  static readonly #pattern = /^(?:[01][0-9]|2[0-3]):[0-5][0-9](?::([0-5][0-9])(?:\.([0-9]{1,3}))?)?$/;

  /**
   * @description Prepares a complete clock time, retaining only significant precision.
   * @param value - The supplied wall-clock time.
   * @returns The shortest equivalent time if valid, otherwise undefined.
   */
  static prepare(value: string): string | undefined {
    const match = TimeValueValidator.#pattern.exec(value);
    if (match === null || match[0] !== value) {
      return undefined;
    }

    const minuteValue = value.slice(0, 5);
    const seconds = match[1] ?? "00";
    const fraction = match[2]?.replace(/0+$/, "") ?? "";
    if (fraction !== "") {
      return `${minuteValue}:${seconds}.${fraction}`;
    }

    return seconds === "00" ? minuteValue : `${minuteValue}:${seconds}`;
  }
}

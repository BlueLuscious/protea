import { DateValueValidator } from "./date-value.validator.js";
import { TimeValueValidator } from "./time-value.validator.js";

/** @description Validates a single local date and time using the calendar and clock domains. */
export class LocalDateTimeValueValidator {
  /**
   * @description Prepares a local date and time as one canonical value with a T separator.
   * @param value - The supplied local date and time with a T or space separator.
   * @returns The canonical value if both fields are valid, otherwise undefined.
   */
  static prepare(value: string): string | undefined {
    const separator = value.search(/[T ]/);
    if (separator === -1) {
      return undefined;
    }

    const date = DateValueValidator.prepare(value.slice(0, separator));
    const time = TimeValueValidator.prepare(value.slice(separator + 1));

    return date === undefined || time === undefined ? undefined : `${date}T${time}`;
  }
}

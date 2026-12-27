/** @description Validates and canonicalises a Gregorian calendar date. */
export class DateValueValidator {
  /** @description Captures the positive-year spelling and the two calendar fields. */
  static readonly #pattern = /^([0-9]{4,})-([0-9]{2})-([0-9]{2})$/;
  /** @description Month lengths in calendar order for a common year. */
  static readonly #monthLengths = Object.freeze([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);

  /**
   * @description Prepares a complete date without converting it to a timestamp.
   * @remarks Reducing to the last four digits preserves the Gregorian 400-year cycle for
   * arbitrarily long years without losing the precision of the confirmed string.
   * @param value - The supplied calendar date.
   * @returns The canonical date if valid, otherwise undefined.
   */
  static prepare(value: string): string | undefined {
    const match = DateValueValidator.#pattern.exec(value);
    const year = match?.[1];
    const month = match?.[2];
    const day = match?.[3];
    if (match?.[0] !== value || year === undefined || month === undefined || day === undefined) {
      return undefined;
    }

    const significantYear = year.replace(/^0+/, "");
    if (significantYear === "") {
      return undefined;
    }

    const monthNumber = Number(month);
    const dayNumber = Number(day);
    const monthLength = DateValueValidator.#monthLengths[monthNumber - 1];
    if (monthLength === undefined || dayNumber === 0) {
      return undefined;
    }

    const cycleYear = Number(year.slice(-4));
    const leap = cycleYear % 4 === 0 && (cycleYear % 100 !== 0 || cycleYear % 400 === 0);
    const maximumDay = monthNumber === 2 && leap ? 29 : monthLength;

    return dayNumber <= maximumDay ? `${significantYear.padStart(4, "0")}-${month}-${day}` : undefined;
  }
}

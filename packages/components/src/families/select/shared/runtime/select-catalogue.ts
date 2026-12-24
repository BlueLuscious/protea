import type { SelectOption } from "../contracts/select-option.contract.js";

/** @description Owns the fixed, ordered catalogue used by the Select family. */
export class SelectCatalogue {
  /** @description The frozen list of captured options in catalogue order. */
  readonly options: readonly SelectOption[];
  /** @description The captured option records indexed by their exact values. */
  readonly #optionsByValue: ReadonlyMap<string, SelectOption>;

  /**
   * @description Validates supplied options and captures their order and exact values.
   * @param input - The supplied option list.
   * @throws {TypeError} If the list is malformed, empty or contains invalid or repeated options.
   */
  constructor(input: unknown) {
    if (!Array.isArray(input) || input.length === 0) {
      throw new TypeError("Select requires a non-empty list of options.");
    }

    const records: readonly unknown[] = input;
    const optionsByValue = new Map<string, SelectOption>();
    for (const record of records) {
      if (record === null || typeof record !== "object" || Array.isArray(record) || !("value" in record)) {
        throw new TypeError("A Select option must be a record with a value.");
      }

      const { value } = record;
      if (typeof value !== "string" || value.length === 0 || optionsByValue.has(value)) {
        throw new TypeError("Select option values must be unique non-empty strings.");
      }

      if ("disabled" in record) {
        const { disabled } = record;
        if (typeof disabled !== "boolean") {
          throw new TypeError("A Select option's disabled flag must be a boolean.");
        }

        optionsByValue.set(value, Object.freeze({ value, disabled }));
      } else {
        optionsByValue.set(value, Object.freeze({ value }));
      }
    }

    if (optionsByValue.size === 0) {
      throw new TypeError("The Select options array must yield at least one record.");
    }

    this.#optionsByValue = optionsByValue;
    this.options = Object.freeze([...optionsByValue.values()]);
  }

  /**
   * @description Looks up an exact value in the captured catalogue.
   * @param value - The option value.
   * @returns The matching option, or undefined when absent.
   */
  getOption(value: string): SelectOption | undefined {
    return this.#optionsByValue.get(value);
  }

  /**
   * @description Resolves a supplied selection value against the catalogue.
   * @param value - A value supplied by a caller or an authority.
   * @returns The matching frozen record.
   * @throws {TypeError} If the value is malformed.
   * @throws {RangeError} If the value is outside the catalogue.
   */
  requireOption(value: unknown): SelectOption {
    if (typeof value !== "string" || value.length === 0) {
      throw new TypeError("A selection value must be a non-empty string.");
    }

    const option = this.getOption(value);
    if (option === undefined) {
      throw new RangeError("The selection value is outside the Select option set.");
    }

    return option;
  }

  /**
   * @description Materialises validated membership as an immutable ordered snapshot.
   * @param selected - Values already validated against this catalogue.
   * @returns The selected values in catalogue order.
   */
  createSnapshot(selected: ReadonlySet<string>): readonly string[] {
    const snapshot: string[] = [];
    for (const { value } of this.options) {
      if (selected.has(value)) {
        snapshot.push(value);
      }
    }

    return Object.freeze(snapshot);
  }
}

/** @description Captures a native select's fixed options and projects their selectedness. */
export class SelectControlOptions {
  /** @description The borrowed native select that owns the live selectedness. */
  #control;
  /** @description The native options indexed by their exact values in document order. */
  #entries;
  /** @description The logical catalogue captured from the native control. */
  #options;

  /**
   * @description Captures the native catalogue and each option's effective availability.
   * @param {HTMLSelectElement} control - The native select supplied by the page.
   */
  constructor(control) {
    if (!(control instanceof HTMLSelectElement) || control.options.length === 0) {
      throw new TypeError("The select control requires a non-empty native option catalogue.");
    }

    /** @type {Map<string, HTMLOptionElement>} */
    const entries = new Map();
    const options = Array.from(control.options, (option) => {
      const { value } = option;
      if (value.length === 0 || entries.has(value)) {
        throw new TypeError("Native option values must be unique non-empty strings.");
      }

      entries.set(value, option);
      return Object.freeze({ value, disabled: option.matches(":disabled") });
    });

    this.#control = control;
    this.#entries = entries;
    this.#options = Object.freeze(options);
  }

  /**
   * @description Reads the fixed option records with their effective availability.
   * @returns {readonly import("@luscious-garden/protea-components/select").SelectOption[]} The captured options.
   */
  get options() {
    return this.#options;
  }

  /**
   * @description Reads the current native single selection.
   * @returns {string} The effective native option value.
   */
  get selectedValue() {
    return this.#control.value;
  }

  /**
   * @description Reads all selected native option values in document order.
   * @returns {string[]} Selected values, including any selected disabled option.
   */
  get selectedValues() {
    return Array.from(this.#control.selectedOptions, ({ value }) => value);
  }

  /**
   * @description Checks the fixed correspondence between a model and its native options.
   * @param {readonly import("@luscious-garden/protea-components/select").SelectOption[]} options - The model catalogue.
   * @returns {void} No value.
   */
  requireMatch(options) {
    const matches = options.length === this.#options.length && this.#options.every(({ value, disabled }, index) =>
      options[index]?.value === value && (options[index]?.disabled ?? false) === disabled,
    );
    if (!matches) {
      throw new TypeError("The native and model option catalogues must have matching values, order and availability.");
    }
  }

  /**
   * @description Projects one model value to the native single selection.
   * @param {string} value - The committed model value.
   * @returns {void} No value.
   */
  projectValue(value) {
    if (this.#control.value !== value) {
      this.#control.value = value;
    }
  }

  /**
   * @description Projects the entire committed membership to native option selectedness.
   * @param {readonly string[]} values - The committed model values.
   * @returns {void} No value.
   */
  projectValues(values) {
    const selected = new Set(values);
    for (const [value, option] of this.#entries) {
      const isSelected = selected.has(value);
      if (option.selected !== isSelected) {
        option.selected = isSelected;
      }
    }
  }
}

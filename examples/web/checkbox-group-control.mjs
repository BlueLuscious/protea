import { SelectionConnection } from "./selection-connection.mjs";

/** @description Projects one fixed selection catalogue into a native checkbox fieldset. */
export class CheckboxGroupControl {
  /** @description The borrowed native fieldset and delegated event source. */
  #group;
  /** @description The fieldset's checkbox members in document order, indexed by exact value. */
  #members;
  /** @description The fixed native catalogue with captured effective availability. */
  #options;

  /**
   * @description Captures named checkbox members that share a fieldset and form owner.
   * @param {HTMLFieldSetElement} group - The caller's labelled native fieldset.
   */
  constructor(group) {
    if (!(group instanceof HTMLFieldSetElement)) {
      throw new TypeError("A checkbox group requires a native fieldset.");
    }

    const checkboxes = Array.from(group.querySelectorAll("input")).filter((input) =>
      input.type === "checkbox" && input.closest("fieldset") === group,
    );
    const first = checkboxes[0];
    if (!first?.name) {
      throw new TypeError("A checkbox group requires at least one named checkbox.");
    }

    /** @type {Map<string, HTMLInputElement>} */
    const members = new Map();
    const options = checkboxes.map((checkbox) => {
      const { name, form, value } = checkbox;
      if (name !== first.name || form !== first.form || value.length === 0 || members.has(value)) {
        throw new TypeError("Group checkboxes must share a name and form owner and have unique non-empty values.");
      }

      members.set(value, checkbox);
      return Object.freeze({ value, disabled: checkbox.matches(":disabled") });
    });

    this.#group = group;
    this.#members = members;
    this.#options = Object.freeze(options);
  }

  /**
   * @description Reads the frozen native member catalogue.
   * @returns {readonly import("@luscious-garden/protea-components/select/multiple").SelectOption[]} The captured options.
   */
  get options() {
    return this.#options;
  }

  /**
   * @description Reads all checked members, including disabled ones, in catalogue order.
   * @returns {string[]} The effective native checked values.
   */
  get selectedValues() {
    const values = [];
    for (const [value, checkbox] of this.#members) {
      if (checkbox.checked) {
        values.push(value);
      }
    }

    return values;
  }

  /**
   * @description Reads the host label for an option when available.
   * @param {string} value - The exact member value.
   * @returns {string} The trimmed label or the logical value.
   */
  labelFor(value) {
    return this.#members.get(value)?.labels?.[0]?.textContent?.trim() || value;
  }

  /**
   * @description Connects the fieldset to one borrowed membership owner.
   * @remarks Each native change proposes only its own member delta over committed state.
   * The owner remains live after the connection is released.
   * @param {import("@luscious-garden/protea-components/select/multiple").MultipleSelectInstance} model - The live group membership.
   * @returns {() => void} An idempotent release of the listener and observation.
   */
  connect(model) {
    const options = model.options;
    const matches = options.length === this.#options.length && this.#options.every(({ value, disabled }, index) =>
      options[index]?.value === value && (options[index]?.disabled ?? false) === disabled,
    );
    if (!matches) {
      throw new TypeError("Native checkbox members must match model values, order and availability.");
    }

    return new SelectionConnection(this.#group, model, {
      read: () => model.selectedValues,
      project: (values) => this.#project(values),
      request: (event) => this.#requestMember(event.target, model),
      subscribe: (listener) => model.subscribeSelectionChange(listener),
      accepts: ({ target }) => this.#member(target) !== undefined,
    }).detach;
  }

  /**
   * @description Resolves an event target against the captured native controls.
   * @param {EventTarget | null} target - The source of a delegated event.
   * @returns {HTMLInputElement | undefined} The matching member, if present.
   */
  #member(target) {
    if (target instanceof HTMLInputElement && this.#members.get(target.value) === target) {
      return target;
    }

    return undefined;
  }

  /**
   * @description Applies one enabled checkbox's intent to the full committed set.
   * @param {EventTarget | null} target - The native event target.
   * @param {import("@luscious-garden/protea-components/select/multiple").MultipleSelectInstance} model - The borrowed membership owner.
   * @returns {void} No value.
   */
  #requestMember(target, model) {
    const member = this.#member(target);
    if (member === undefined || member.matches(":disabled")) {
      return;
    }

    const { value, checked } = member;
    const current = model.selectedValues;
    if (checked !== current.includes(value)) {
      const next = checked ? [...current, value] : current.filter((selected) => selected !== value);
      model.requestSelection(next);
    }
  }

  /**
   * @description Projects the complete committed membership onto the native checkboxes.
   * @param {readonly string[]} values - The committed group selection.
   * @returns {void} No value.
   */
  #project(values) {
    const selected = new Set(values);
    for (const [value, checkbox] of this.#members) {
      const checked = selected.has(value);
      if (checkbox.checked !== checked) {
        checkbox.checked = checked;
      }
    }
  }
}

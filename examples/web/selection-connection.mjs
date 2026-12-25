import { Scope, componentLifecycleStates } from "@luscious-garden/protea-core";

/**
 * @description Owns a native selection binding's change listener and model observation.
 * @template Selection - The scalar or set snapshot projected by the binding.
 */
export class SelectionConnection {
  /** @description The scope for the connections acquired by this binding. */
  #scope = Scope.create();
  /** @description The borrowed model lifetime used to stop requests and projection after disposal. */
  #model;
  /** @description The binding's native request and model projection operations. */
  #operations;
  /** @description Whether installation finished and native requests may proceed. */
  #mounted = false;

  /**
   * @description Connects one native change event and projects effective model selection.
   * @param {HTMLElement} control - The native change event source.
   * @param {import("@luscious-garden/protea-core").ComponentLifetime} model - The borrowed live model.
   * @param {{
   *   read: () => Selection,
   *   project: (selection: Selection) => void,
   *   request: (event: Event) => void,
   *   subscribe: (listener: (change: { readonly current: Selection }) => void) => () => void,
   *   accepts?: (event: Event) => boolean,
   * }} operations - How this variant reads, requests, observes and projects selection.
   */
  constructor(control, model, operations) {
    this.#model = model;
    this.#operations = operations;

    try {
      if (!this.#isLive()) {
        throw new Error("The selection binding requires a live model.");
      }

      this.#scope.addCleanup(operations.subscribe(({ current }) => this.#project(current)));
      this.#scope.addCleanup(() => control.removeEventListener("change", this.#requestChange));
      control.addEventListener("change", this.#requestChange);

      this.#reconcile();
      if (!this.#isLive()) {
        throw new Error("The selection model ended during binding.");
      }

      this.#mounted = true;
    } catch (error) {
      try {
        this.#scope.dispose();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "The selection binding failed to connect and release its resources.");
      }

      throw error;
    }
  }

  /**
   * @description Exposes the binding scope's detached disposal operation.
   * @returns {() => void} An idempotent release of the native listener and model observation.
   */
  get detach() {
    return this.#scope.dispose;
  }

  /**
   * @description Reads the lifetime of this binding's own connections.
   * @returns {import("@luscious-garden/protea-core").ComponentLifecycleType} The connection state.
   */
  get lifecycle() {
    return this.#scope.lifecycle;
  }

  /**
   * @description Reports whether the binding may still interact with its borrowed model and view.
   * @returns {boolean} Whether the binding and model are both live.
   */
  #isLive() {
    return this.#scope.lifecycle === componentLifecycleStates.active &&
      this.#model.lifecycle === componentLifecycleStates.active;
  }

  /**
   * @description Projects an observed or read snapshot while the connection is live.
   * @param {Selection} selection - The effective model selection.
   * @returns {void} No value.
   */
  #project(selection) {
    if (this.#isLive()) {
      this.#operations.project(selection);
    }
  }

  /**
   * @description Reconciles the control from current model state.
   * @returns {void} No value.
   */
  #reconcile() {
    if (this.#isLive()) {
      this.#project(this.#operations.read());
    }
  }

  /**
   * @description Forwards one native change and reconciles its effective selection.
   * @param {Event} event - The native change event.
   * @returns {void} No value.
   */
  #requestChange = (event) => {
    if (!this.#mounted || !this.#isLive() || this.#operations.accepts?.(event) === false) {
      return;
    }

    try {
      this.#operations.request(event);
    } catch (error) {
      try {
        this.#reconcile();
      } catch (projectionError) {
        throw new AggregateError([error, projectionError], "The selection request and state projection failed.");
      }

      throw error;
    }

    this.#reconcile();
  };
}

import { componentLifecycleStates } from "../constants/component-lifecycle-states.constant.js";
import { componentReservedMembers } from "../constants/component-reserved-members.constant.js";
import type { ComponentDefinition } from "../contracts/component-definition.contract.js";
import type { ComponentInstance } from "../contracts/component-instance.contract.js";
import type { TComponentCreationOptions } from "../types/internal/component-creation-options.type.js";
import type { ComponentDefinitionFactory } from "./component-definition.factory.js";
import { ComponentScope } from "./component-scope.js";

/** @description Owns model construction and failure cleanup for each new component. */
export class ComponentInstanceFactory {
  /** @description The authority for inspecting prepared definitions. */
  readonly #definitions: ComponentDefinitionFactory;

  /**
   * @description Creates a factory that validates definitions before acquiring a scope.
   * @param definitions - The definition factory shared by the public construction API.
   */
  constructor(definitions: ComponentDefinitionFactory) {
    this.#definitions = definitions;
  }

  /**
   * @description Constructs one model and completes a protected instance before exposing it.
   * @remarks Captures cleanup before author code. The options tuple permits omission only when
   * the constructor accepts undefined. The result assertion reflects the fields installed below.
   * @typeParam Options - The options accepted by the constructor.
   * @typeParam Surface - The model's public members.
   * @param definition - A prepared definition to retain by reference.
   * @param options - Borrowed options for this creation.
   * @returns The active model instance with its common members installed.
   */
  create<Options, Surface extends object>(
    definition: ComponentDefinition<Options, Surface>,
    ...[options]: TComponentCreationOptions<Options>
  ): ComponentInstance<ComponentDefinition<Options, Surface>> & Surface {
    const model = this.#definitions.readModel(definition);
    const scope = new ComponentScope().view;
    const { dispose } = scope;

    try {
      const instance = new model(scope, options as Options);
      this.#validateModel(instance, model);

      if (scope.lifecycle !== componentLifecycleStates.active) {
        throw new Error("Component model must leave its scope active.");
      }

      Object.defineProperty(instance, "definition", { value: definition, enumerable: true });
      Object.defineProperty(instance, "lifecycle", { get: () => scope.lifecycle, enumerable: true });
      Object.defineProperty(instance, "dispose", { value: dispose, enumerable: true });
      Object.defineProperty(instance, "then", { value: undefined });
      Object.seal(instance);

      if (scope.lifecycle !== componentLifecycleStates.active) {
        throw new Error("Component construction must leave its scope active.");
      }

      return instance as ComponentInstance<ComponentDefinition<Options, Surface>> & Surface;
    } catch (error) {
      try {
        dispose();
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], "Component construction and cleanup failed.");
      }

      throw error;
    }
  }

  /**
   * @description Checks a direct model's prototype, extensibility and reserved surface members.
   * @remarks The reserved names include inherited properties. Ordinary accessors are never invoked.
   * @param instance - The object returned by the constructor.
   * @param model - The validated constructor.
   * @returns No value if validation succeeds.
   */
  #validateModel(instance: object, model: object): void {
    const prototype = Object.getOwnPropertyDescriptor(model, "prototype")?.value;

    if (prototype === null || typeof prototype !== "object" ||
      Object.getPrototypeOf(instance) !== prototype || !Object.isExtensible(instance)) {
      throw new TypeError("Component model must construct an extensible instance with its own prototype.");
    }

    for (const member of componentReservedMembers) {
      if (member in instance) {
        throw new TypeError("Component model cannot expose reserved member '" + member + "'.");
      }
    }
  }
}

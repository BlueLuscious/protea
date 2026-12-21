import { componentLifecycleStates } from "../../lifetime/constants/component-lifecycle-states.constant.js";
import type { ComponentScope } from "../../lifetime/contracts/component-scope.contract.js";
import type { ComponentIdentity } from "../contracts/component-identity.contract.js";
import type { ComponentInstance } from "../contracts/component-instance.contract.js";
import type { ComponentType } from "../types/component.type.js";

/** @description Validates component constructors and their constructed instances. */
export class ComponentValidator {
  /** @description The static identity property of a component type. */
  static readonly #identityProperty = "identity" satisfies keyof ComponentType;
  /** @description The optional namespace property of a component identity. */
  static readonly #namespaceProperty = "namespace" satisfies keyof ComponentIdentity;
  /** @description The promise assimilation property reserved on component instances. */
  static readonly #thenProperty = "then";
  /** @description The lowercase ASCII kebab-case grammar for identity parts. */
  static readonly #identityPartPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

  /**
   * @description Captures a component type's own prototype without invoking its constructor.
   * @param component - The component constructor to inspect.
   * @returns The captured prototype.
   */
  static readPrototype(component: ComponentType): object {
    if (typeof component !== "function") {
      throw new TypeError("Component type must be a constructor.");
    }

    const prototype = ComponentValidator.#readDataField(component, "prototype");

    if (prototype === null || typeof prototype !== "object") {
      throw new TypeError("Component type must supply an own prototype.");
    }

    return prototype;
  }

  /**
   * @description Validates and locks the component class's own logical identity.
   * @remarks Verifies constructability without invoking author construction before locking mutable metadata.
   * @param component - The component constructor to inspect.
   * @returns The exact frozen identity published by the component class.
   */
  static readIdentity(component: ComponentType): ComponentIdentity {
    const descriptor = Reflect.getOwnPropertyDescriptor(component, ComponentValidator.#identityProperty);

    if (descriptor === undefined || !Object.hasOwn(descriptor, "value")) {
      throw new TypeError("Component type must supply an own data identity.");
    }

    const identity: unknown = descriptor.value;
    ComponentValidator.#validateIdentity(identity);

    if (descriptor.configurable || descriptor.writable) {
      Reflect.construct(Object, [], component);
      Object.defineProperty(component, ComponentValidator.#identityProperty, {
        value: identity,
        configurable: false,
        writable: false,
      });
    }

    return identity;
  }

  /**
   * @description Completes the instance's structural and lifetime validation before publication.
   * @remarks Authors retain ownership of component prototypes and behaviour.
   * @param instance - The constructed component instance.
   * @param prototype - The prototype captured before construction.
   * @param identity - The validated identity supplied to construction.
   * @param scope - The fresh scope owned by this creation.
   * @returns No value.
   */
  static validateInstance(
    instance: ComponentInstance,
    prototype: object,
    identity: ComponentIdentity,
    scope: ComponentScope,
  ): void {
    if (instance === null || typeof instance !== "object" ||
      Object.getPrototypeOf(instance) !== prototype || !Object.isExtensible(instance)) {
      throw new TypeError("Component type must construct an extensible instance with its own prototype.");
    }

    ComponentValidator.#assertNonThenable(instance);
    ComponentValidator.#validateLifetime(instance, identity, scope);
    ComponentValidator.#assertNonThenable(instance);

    Object.defineProperty(instance, ComponentValidator.#thenProperty, {
      value: undefined,
      configurable: false,
      enumerable: false,
      writable: false,
    });
    Object.seal(instance);

    if (Object.getPrototypeOf(instance) !== prototype) {
      throw new TypeError("Component instance must retain its prototype after sealing.");
    }

    ComponentValidator.#validateLifetime(instance, identity, scope);
  }

  /**
   * @description Validates the shape and spelling of the frozen identity.
   * @param identity - The inspected identity value.
   * @returns No value.
   */
  static #validateIdentity(identity: unknown): asserts identity is ComponentIdentity {
    if (identity === null || typeof identity !== "object" || !Object.isFrozen(identity)) {
      throw new TypeError("Component identity must be a frozen object.");
    }

    const name = ComponentValidator.#readDataField(identity, "name" satisfies keyof ComponentIdentity);
    const namespace = ComponentValidator.#readDataField(identity, ComponentValidator.#namespaceProperty);
    const pattern = ComponentValidator.#identityPartPattern;

    if (typeof name !== "string" || !pattern.test(name)) {
      throw new TypeError("Component name must be lowercase ASCII kebab-case.");
    }

    if (namespace === undefined && ComponentValidator.#namespaceProperty in identity) {
      throw new TypeError("A component namespace must be an own string property when present.");
    }

    if (namespace !== undefined && (typeof namespace !== "string" || !pattern.test(namespace))) {
      throw new TypeError("Component namespace must be lowercase ASCII kebab-case when supplied.");
    }
  }

  /**
   * @description Rejects an own or inherited promise assimilation member before publication.
   * @param instance - The component instance being validated.
   * @returns No value.
   */
  static #assertNonThenable(instance: ComponentInstance): void {
    if (ComponentValidator.#thenProperty in instance) {
      throw new TypeError(`Component instances cannot expose '${ComponentValidator.#thenProperty}'.`);
    }
  }

  /**
   * @description Checks that the instance honours the identity and lifetime supplied to it.
   * @param instance - The constructed component instance.
   * @param identity - The captured identity.
   * @param scope - The independently owned scope.
   * @returns No value.
   */
  static #validateLifetime(instance: ComponentInstance, identity: ComponentIdentity, scope: ComponentScope): void {
    if (instance.identity !== identity || instance.dispose !== scope.dispose) {
      throw new TypeError("Component instance must retain its supplied identity and dispose operation.");
    }

    if (instance.lifecycle !== componentLifecycleStates.active || scope.lifecycle !== componentLifecycleStates.active) {
      throw new Error("Component construction must leave its scope active.");
    }
  }

  /**
   * @description Reads an own data field without evaluating an accessor.
   * @param target - The inspected object.
   * @param key - The field name.
   * @returns The field value, or undefined when absent.
   */
  static #readDataField(target: object, key: string): unknown {
    const descriptor = Reflect.getOwnPropertyDescriptor(target, key);

    if (descriptor === undefined) {
      return undefined;
    }

    if (!Object.hasOwn(descriptor, "value")) {
      throw new TypeError(`Component field '${key}' must be an own data property.`);
    }

    return descriptor.value;
  }
}

import type { ComponentIdentity } from "../../component/contracts/component-identity.contract.js";
import type { ComponentDefinitionInput } from "../../component/contracts/component-definition-input.contract.js";
import type { ComponentDefinition } from "../../component/contracts/component-definition.contract.js";
import type { ComponentInstance } from "../../component/contracts/component-instance.contract.js";
import type { TComponentCreationOptions } from "../../component/types/internal/component-creation-options.type.js";

/** @description Prepares reusable model definitions and creates independent instances from them. */
export interface ComponentApi {
  /**
   * @description Copies a valid identity and captures the constructor in a fresh frozen definition.
   * @remarks Throws for invalid recognised fields. Preparation acquires no instance resources.
   * The exact-constructor overload also retains generic model signatures when their options
   * and members cannot be expressed through the other overload.
   * @typeParam Options - The options accepted by the constructor.
   * @typeParam Surface - The model's public members.
   * @typeParam Definition - The authored definition with its exact constructor signature.
   * @param input - Authored identity and constructor.
   * @returns The prepared definition.
   */
  readonly define: {
    <Options = void, Surface extends object = object>(
      input: ComponentDefinitionInput<Options, Surface>,
    ): ComponentDefinition<Options, Surface>;
    <Definition extends ComponentDefinitionInput<never, object>>(
      input: Definition,
    ): {
      readonly identity: ComponentIdentity;
      readonly model: Definition["model"];
    } & ComponentDefinition<
      ConstructorParameters<Definition["model"]>["length"] extends 0 | 1
        ? void
        : ConstructorParameters<Definition["model"]>[1],
      InstanceType<Definition["model"]>
    >;
  };
  /**
   * @description Creates an active model instance with its own lifetime and prepared definition.
   * @remarks The constructor must finish synchronously. Failure finalises the newly acquired scope.
   * @typeParam Options - The options accepted by the constructor.
   * @typeParam Surface - The model's public members.
   * @param definition - A structurally prepared definition.
   * @param options - Options for this creation, optional when the constructor accepts undefined.
   * @returns A fresh component associated with the supplied definition.
   */
  readonly create: <Options, Surface extends object>(
    definition: ComponentDefinition<Options, Surface>,
    ...options: TComponentCreationOptions<Options>
  ) => ComponentInstance<ComponentDefinition<Options, Surface>> & Surface;
}

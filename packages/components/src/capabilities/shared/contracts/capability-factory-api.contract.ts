import type { ComponentScope } from "@luscious-garden/protea-core";

/**
 * @description Describes the creation operation shared by public capability factories.
 * @typeParam Capability - The capability returned by construction.
 * @typeParam Options - The tuple describing the factory's configuration argument.
 */
export interface CapabilityFactoryApi<Capability extends object, Options extends [options?: unknown]> {
  /**
   * @description Creates an independent capability within a borrowed lifetime.
   * @remarks The caller retains disposal authority. Failed setup attempts to release only its own acquisitions.
   * @param scope - The active scope borrowed for lifetime checks and cleanup registration.
   * @param options - The configuration accepted by this factory.
   * @returns The constructed capability sharing the supplied scope's lifetime.
   */
  readonly create: (scope: ComponentScope, ...options: Options) => Capability;
}

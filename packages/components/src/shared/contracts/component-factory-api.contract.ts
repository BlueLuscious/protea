import type { ComponentInstance } from "@luscious-garden/protea-core";

/**
 * @description Describes the creation operation shared by public component member APIs.
 * @typeParam Instance - The structural component instance returned by construction.
 * @typeParam Options - The arguments accepted by the member's creation operation.
 */
export interface ComponentFactoryApi<
  Instance extends ComponentInstance,
  Options extends unknown[],
> {
  /** @description Constructs an independent component using its specialised options. */
  readonly create: (...options: Options) => Instance;
}

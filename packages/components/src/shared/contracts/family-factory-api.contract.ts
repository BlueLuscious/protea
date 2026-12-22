import type { ComponentInstance } from "@luscious-garden/protea-core";

/**
 * @description Describes the creation operation shared by concrete component factories.
 * @typeParam Creator - The specialised construction signature of the family member.
 */
export interface FamilyFactoryApi<Creator extends (...options: never[]) => ComponentInstance> {
  /** @description Constructs an independent component using its specialised options. */
  readonly create: Creator;
}

/**
 * @description Portable metadata identifying one file supplied by its owner.
 * @remarks The reference carries no file handle, path or access to file contents.
 */
export interface FileReference {
  /** @description Non-empty opaque identifier supplied by the application or host. */
  readonly id: string;
  /** @description Non-empty display name supplied with the reference. */
  readonly name: string;
  /** @description Reported media type, with an empty string representing an unknown type. */
  readonly type: string;
  /** @description Non-negative safe integer size in bytes. */
  readonly size: number;
  /** @description Signed safe integer modification time in milliseconds since the Unix epoch. */
  readonly lastModified: number;
}

/**
 * What to do when a matching resource already has one of the configured tag keys.
 * The decision runs after CDK has expanded `Tags.of` onto the resource.
 */
export enum TagConflict {
  /**
   * Leave the existing tag unless this aspect's priority is strictly higher.
   * A missing key is added.
   */
  KEEP = 'keep',
  /**
   * Apply this aspect's value when its priority is greater than or equal to the existing tag.
   */
  OVERWRITE = 'overwrite',
  /**
   * Fail synthesis when a comparable existing value differs.
   * A missing key is added. An unresolved existing value fails synthesis.
   */
  ERROR = 'error',
}

const knownTagConflicts: readonly string[] = Object.values(TagConflict);

/**
 * Returns `onConflict`, or {@link TagConflict.OVERWRITE} when it is omitted.
 *
 * @param onConflict - Requested conflict mode.
 * @returns The mode to use.
 * @throws If `onConflict` is not a {@link TagConflict} value.
 */
export const resolveOnConflict = (onConflict: TagConflict | undefined): TagConflict => {
  const value = onConflict ?? TagConflict.OVERWRITE;
  if (!knownTagConflicts.includes(value)) {
    throw new Error('onConflict must be keep, overwrite, or error.');
  }
  return value;
};

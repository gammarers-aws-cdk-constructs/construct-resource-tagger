import { AspectPriority } from 'aws-cdk-lib';

/**
 * First aspect priority for tag resolution.
 * CDK tag aspects run at 200 or 500. Read-only aspects run at 1000.
 * 600 is after those tags are on the resource and before read-only checks.
 */
const tagConflictPriorityBase = 600;

/**
 * Priority for the tag-resolution aspect at `index` in a registration list.
 * Later indexes run later, so a later policy can replace an equal-priority tag.
 *
 * @param index - Zero-based position in the registration list.
 * @returns Aspect priority below the read-only band.
 * @throws If the priority would reach read-only aspects.
 */
export const applyAspectPriority = (index: number): number => {
  const priority = tagConflictPriorityBase + index;
  if (priority >= AspectPriority.READONLY) {
    throw new Error('tag conflict aspect priority exhausted.');
  }
  return priority;
};

/**
 * Priority for the tag-key check at `index`.
 * The read-only band runs after every apply priority from {@link applyAspectPriority}.
 *
 * @param index - Zero-based position in the registration list.
 * @returns Read-only aspect priority for that position.
 */
export const validateAspectPriority = (index: number): number =>
  AspectPriority.READONLY + index;

import { TagManager, Token } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';

/** Message carried by {@link ConstructResourceTaggerUnreadableTagsError}. */
const unreadableTagsMessage = 'Tags cannot be read from the construct.';

/**
 * Base error for tag-key reading inside this package.
 * Not part of the published entry point.
 */
export abstract class ConstructResourceTaggerError extends Error {
  override readonly name: string = 'ConstructResourceTaggerError';

  /**
   * @param message - Error message shown to the caller that catches this error.
   */
  protected constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, ConstructResourceTaggerError.prototype);
  }
}

/**
 * Thrown when a construct has no tag manager, or its tags cannot be listed.
 * A resource with no tags is not this error.
 */
export class ConstructResourceTaggerUnreadableTagsError extends ConstructResourceTaggerError {
  override readonly name: string = 'ConstructResourceTaggerUnreadableTagsError';

  /**
   * Creates an error for a construct whose tags cannot be read.
   */
  constructor() {
    super(unreadableTagsMessage);
    Object.setPrototypeOf(this, ConstructResourceTaggerUnreadableTagsError.prototype);
  }
}

/**
 * One tag already stored on a construct.
 * `value` is omitted when the stored value is an unresolved token.
 */
export interface AppliedTag {
  readonly value: string | undefined;
  readonly priority: number;
}

/**
 * Reads the priority map `TagManager.setTag` uses.
 * That map is not part of the public TagManager API.
 *
 * @param tagManager - Tag manager attached to a construct.
 * @returns Priorities keyed by tag key, or `undefined` when the map is not readable.
 */
const readPriorities = (tagManager: TagManager): ReadonlyMap<string, number> | undefined => {
  const candidate = (tagManager as unknown as { priorities?: unknown }).priorities;
  if (!(candidate instanceof Map)) {
    return undefined;
  }

  return candidate as Map<string, number>;
};

/**
 * Collects tags already present on a construct.
 * Array-shaped and map-shaped tag properties are both read through `tagValues`.
 *
 * @param node - Construct that may expose a tag manager.
 * @returns Applied tags. An empty map means the resource has no tags.
 * @throws {@link ConstructResourceTaggerUnreadableTagsError} when tags cannot be read.
 */
export const readAppliedTags = (node: IConstruct): ReadonlyMap<string, AppliedTag> => {
  const tagManager = TagManager.of(node);
  if (!tagManager || typeof tagManager.tagValues !== 'function') {
    throw new ConstructResourceTaggerUnreadableTagsError();
  }

  const priorities = readPriorities(tagManager);
  if (!priorities) {
    throw new ConstructResourceTaggerUnreadableTagsError();
  }

  const tags = new Map<string, AppliedTag>();
  for (const [key, value] of Object.entries(tagManager.tagValues())) {
    if (Token.isUnresolved(key)) {
      throw new ConstructResourceTaggerUnreadableTagsError();
    }
    const priority = priorities.get(key);
    if (priority === undefined) {
      throw new ConstructResourceTaggerUnreadableTagsError();
    }
    tags.set(key, {
      priority,
      value: Token.isUnresolved(value) ? undefined : value,
    });
  }
  return tags;
};

/**
 * Collects tag keys already present on a construct.
 *
 * @param node - Construct that may expose a tag manager.
 * @returns Existing tag keys. An empty set means the resource has no tags.
 * @throws {@link ConstructResourceTaggerUnreadableTagsError} when tags cannot be read.
 */
export const readExistingTagKeys = (node: IConstruct): ReadonlySet<string> =>
  new Set(readAppliedTags(node).keys());

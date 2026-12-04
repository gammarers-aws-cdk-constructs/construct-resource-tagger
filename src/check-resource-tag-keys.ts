import { Annotations, type IAspect } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { ConstructResourceTaggerUnreadableTagsError, readExistingTagKeys } from './existing-tag-keys';
import { matchesTagTarget, type TagTarget } from './tag-target';

/**
 * Returns the tag keys that must be present on one matching resource.
 */
export interface RequiredTagKeys {
  /**
   * @param node - L1 resource that passed resource type and path filters.
   * @returns Tag keys that must already be present. Values are not checked.
   */
  (node: IConstruct): readonly string[];
}

/**
 * CDK aspect that reports missing tag keys on a shared tag target.
 * It does not apply tags.
 */
export class CheckResourceTagKeys implements IAspect {
  /**
   * @param target - Resource types and optional path matcher.
   * @param requiredTagKeys - Keys required for each matching resource.
   */
  public constructor(
    private readonly target: TagTarget,
    private readonly requiredTagKeys: RequiredTagKeys,
  ) {}

  /**
   * Reports missing keys when `node` matches `target`.
   * Tags that cannot be read add an error annotation.
   *
   * @param node - Construct visited during aspect traversal.
   */
  public visit(node: IConstruct): void {
    if (!matchesTagTarget(node, this.target)) {
      return;
    }

    let keys: ReadonlySet<string>;
    try {
      keys = readExistingTagKeys(node);
    } catch (error) {
      if (!(error instanceof ConstructResourceTaggerUnreadableTagsError)) {
        throw error;
      }
      Annotations.of(node).addError('Cannot read tags to verify required tag keys.');
      return;
    }

    for (const key of this.requiredTagKeys(node)) {
      if (keys.has(key)) {
        continue;
      }
      Annotations.of(node).addError(`Missing required tag key "${key}".`);
    }
  }
}

import { Annotations, type IAspect, TagManager, type TagProps } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { ConstructResourceTaggerUnreadableTagsError, readAppliedTags, type AppliedTag } from './existing-tag-keys';
import { TagConflict } from './on-conflict';
import { matchesTagTarget, type TagTarget } from './tag-target';

/**
 * Builds tag key-value pairs for one matching construct.
 * Stack name, construct ID, and path are available on `node`.
 */
export interface ConstructResourceTagValues {
  /**
   * @param node - L1 resource that passed resource type and path filters.
   * @returns Tag key-value pairs applied to `node`.
   */
  (node: IConstruct): Record<string, string>;
}

/**
 * Priority used when `tagProps.priority` is omitted.
 * Matches the default priority of `Tags.of(scope).add`.
 */
const defaultTagPriority = 100;

/**
 * Returns the tag map for `node`, invoking a callback when `tags` is a function.
 *
 * @param tags - Static tag map or a per-construct resolver.
 * @param node - Matching L1 resource.
 * @returns Tag key-value pairs to apply.
 */
export const resolveTags = (
  tags: Record<string, string> | ConstructResourceTagValues,
  node: IConstruct,
): Record<string, string> => {
  if (typeof tags === 'function') {
    return tags(node);
  }
  return tags;
};

/**
 * Whether the tag is applied to instances an Auto Scaling group launches.
 * Callers pass this enum. `TagManager.setTag` still receives a boolean.
 */
enum LaunchedInstanceTagging {
  /**
   * Apply the tag to launched instances.
   */
  APPLY = 'apply',
  /**
   * Leave launched instances untagged.
   */
  SKIP = 'skip',
}

/**
 * Applies one policy tag with `setTag`.
 * A later `Tags.of` aspect cannot be registered from this priority: aspect
 * stabilization rejects an earlier-priority aspect after this one has run.
 * `setTag` writes the tag onto the manager immediately, using the same
 * priority rule as CDK (`priority` greater than or equal to the stored one wins).
 */
const applyTag = (
  tagManager: TagManager,
  key: string,
  value: string,
  priority: number,
  launchedInstanceTagging: LaunchedInstanceTagging,
): void => {
  tagManager.setTag(
    key,
    value,
    priority,
    launchedInstanceTagging === LaunchedInstanceTagging.APPLY,
  );
};

/**
 * Decides keep / error for one key after tags have been expanded.
 * `overwrite` does not use this path.
 */
const resolveKeptTag = (
  node: IConstruct,
  tagManager: TagManager,
  onConflict: TagConflict,
  key: string,
  value: string,
  existing: AppliedTag | undefined,
  policyPriority: number,
  launchedInstanceTagging: LaunchedInstanceTagging,
): void => {
  if (existing === undefined) {
    applyTag(tagManager, key, value, policyPriority, launchedInstanceTagging);
    return;
  }
  if (existing.value === undefined) {
    if (onConflict === TagConflict.ERROR) {
      Annotations.of(node).addError(`Cannot compare tag "${key}" because its value is unresolved.`);
    }
    return;
  }
  if (onConflict === TagConflict.ERROR) {
    if (existing.value !== value) {
      Annotations.of(node).addError(`Tag "${key}" differs from the policy value.`);
    }
    return;
  }
  if (policyPriority > existing.priority) {
    applyTag(tagManager, key, value, policyPriority, launchedInstanceTagging);
  }
};

/**
 * CDK aspect that resolves configured tags after tag expansion.
 */
export class ResolveConstructResourceTags implements IAspect {
  /**
   * @param target - Resource types and optional path matcher.
   * @param tags - Static tag map or a per-construct resolver.
   * @param onConflict - How to treat a key that already exists.
   * @param tagProps - Priority and resource-type options for each applied tag.
   */
  public constructor(
    private readonly target: TagTarget,
    private readonly tags: Record<string, string> | ConstructResourceTagValues,
    private readonly onConflict: TagConflict,
    private readonly tagProps: TagProps | undefined,
  ) {}

  /**
   * Applies tags when `node` matches the configured resource types and path.
   *
   * @param node - Construct visited during aspect traversal.
   */
  public visit(node: IConstruct): void {
    if (!matchesTagTarget(node, this.target)) {
      return;
    }

    const tagManager = TagManager.of(node);
    if (!tagManager) {
      this.reportUnreadable(node);
      return;
    }
    if (!tagManager.applyTagAspectHere(
      this.tagProps?.includeResourceTypes,
      this.tagProps?.excludeResourceTypes,
    )) {
      return;
    }

    const tags = resolveTags(this.tags, node);
    const policyPriority = this.tagProps?.priority ?? defaultTagPriority;
    const launchedInstanceTagging = this.tagProps?.applyToLaunchedInstances === false
      ? LaunchedInstanceTagging.SKIP
      : LaunchedInstanceTagging.APPLY;
    if (this.onConflict === TagConflict.OVERWRITE) {
      for (const [key, value] of Object.entries(tags)) {
        applyTag(tagManager, key, value, policyPriority, launchedInstanceTagging);
      }
      return;
    }

    let applied: ReadonlyMap<string, AppliedTag>;
    try {
      applied = readAppliedTags(node);
    } catch (error) {
      if (!(error instanceof ConstructResourceTaggerUnreadableTagsError)) {
        throw error;
      }
      this.reportUnreadable(node);
      return;
    }

    for (const [key, value] of Object.entries(tags)) {
      resolveKeptTag(
        node,
        tagManager,
        this.onConflict,
        key,
        value,
        applied.get(key),
        policyPriority,
        launchedInstanceTagging,
      );
    }
  }

  /**
   * `keep` and `error` need the current tags. A missing tag manager is a synthesis error.
   * `overwrite` has nothing to write when the resource cannot store tags.
   *
   * @param node - Matching L1 resource whose tags cannot be read.
   */
  private reportUnreadable(node: IConstruct): void {
    if (this.onConflict === TagConflict.OVERWRITE) {
      return;
    }
    Annotations.of(node).addError('Cannot read tags to resolve tag conflicts.');
  }
}

import { Annotations, AspectPriority, Aspects, CfnResource, IAspect, TagManager, type TagProps } from 'aws-cdk-lib';
import { IConstruct } from 'constructs';
import { ConstructResourceTaggerUnreadableTagsError, readAppliedTags, type AppliedTag } from './existing-tag-keys';
import { IPathMatcher, PathMatcher } from './path-matcher';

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

/** Configuration for {@link ConstructResourceTagger.apply}. */
export interface ApplyResourceTaggersProps {
  /**
   * Scopes that receive every tagger.
   * Must contain at least one scope.
   */
  readonly scopes: IConstruct[];
  /**
   * Aspects registered on each scope, in array order.
   * With the default conflict mode, a later tagger overwrites the same tag key when priorities are equal.
   * Must contain at least one tagger.
   */
  readonly taggers: ConstructResourceTagger[];
}

/** Configuration for {@link ConstructResourceTagger}. */
export interface ConstructResourceTaggerProps {
  /**
   * CloudFormation type names of target L1 resources
   * (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`).
   * Must contain at least one entry.
   */
  readonly resourceTypes: string[];
  /**
   * Tag key-value pairs applied to each matching resource, or a function
   * that returns them for that resource. The function runs once per L1
   * resource that passes the resource type and path filters.
   */
  readonly tags: Record<string, string> | ConstructResourceTagValues;
  /**
   * Optional construct path prefix matched at `/`-delimited segment
   * boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`,
   * but not `Stack/NonProd`.
   *
   * Cannot be combined with {@link pathMatcher}.
   *
   * @see PathMatcher.prefix
   */
  readonly pathFilter?: string;
  /**
   * Optional matcher that decides whether a construct should be tagged.
   * Use {@link PathMatcher.pattern} for regular expressions, or implement
   * {@link IPathMatcher} for a custom predicate.
   *
   * Cannot be combined with {@link pathFilter}.
   */
  readonly pathMatcher?: IPathMatcher;
  /**
   * How to resolve a tag key that already exists after CDK expands tags.
   *
   * @default TagConflict.OVERWRITE
   */
  readonly onConflict?: TagConflict;
  /**
   * Options forwarded when a tag is applied, such as `priority`,
   * `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`.
   *
   * @see TagProps
   */
  readonly tagProps?: TagProps;
}

/**
 * Priority used when `tagProps.priority` is omitted.
 * Matches the default priority of `Tags.of(scope).add`.
 */
const defaultTagPriority = 100;

/**
 * First aspect priority for conflict resolution.
 * CDK tag aspects run at 200 or 500. Read-only aspects run at 1000.
 * 600 is after those tags are on the resource and before read-only checks.
 */
const tagConflictPriorityBase = 600;

const knownTagConflicts: readonly string[] = Object.values(TagConflict);

/**
 * Returns the tag map for `node`, invoking a callback when `tags` is a function.
 *
 * @param tags - Static tag map or a per-construct resolver.
 * @param node - Matching L1 resource.
 * @returns Tag key-value pairs to apply.
 */
const resolveTags = (
  tags: Record<string, string> | ConstructResourceTagValues,
  node: IConstruct,
): Record<string, string> => {
  if (typeof tags === 'function') {
    return tags(node);
  }
  return tags;
};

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
  applyToLaunchedInstances: boolean,
): void => {
  tagManager.setTag(key, value, priority, applyToLaunchedInstances);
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
  applyToLaunchedInstances: boolean,
): void => {
  if (existing === undefined) {
    applyTag(tagManager, key, value, policyPriority, applyToLaunchedInstances);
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
    applyTag(tagManager, key, value, policyPriority, applyToLaunchedInstances);
  }
};

/**
 * CDK aspect that resolves configured tags after tag expansion.
 */
class ResolveConstructResourceTags implements IAspect {
  public constructor(
    private readonly resourceTypes: ReadonlySet<string>,
    private readonly tags: Record<string, string> | ConstructResourceTagValues,
    private readonly pathMatcher: IPathMatcher | undefined,
    private readonly onConflict: TagConflict,
    private readonly tagProps: TagProps | undefined,
  ) {}

  /**
   * Applies tags when `node` matches the configured resource types and path.
   *
   * @param node - Construct visited during aspect traversal.
   */
  public visit(node: IConstruct): void {
    if (!CfnResource.isCfnResource(node)) {
      return;
    }
    if (!this.resourceTypes.has(node.cfnResourceType)) {
      return;
    }
    if (this.pathMatcher && !this.pathMatcher.matches(node)) {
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
    const applyToLaunchedInstances = this.tagProps?.applyToLaunchedInstances !== false;
    if (this.onConflict === TagConflict.OVERWRITE) {
      for (const [key, value] of Object.entries(tags)) {
        applyTag(tagManager, key, value, policyPriority, applyToLaunchedInstances);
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
        applyToLaunchedInstances,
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

/**
 * CDK aspect that applies tags to L1 resources matching configured
 * CloudFormation resource types.
 *
 * Register with `Aspects.of(scope).add(new ConstructResourceTagger({ ... }))`.
 * The aspect schedules conflict resolution after CDK expands tags and before
 * read-only aspects. {@link ConstructResourceTagger.apply} registers several
 * taggers on one or more scopes.
 */
export class ConstructResourceTagger implements IAspect {
  /**
   * Registers each tagger on every scope, preserving tagger order.
   *
   * @param props - Scopes and the taggers to register on each of them.
   * @throws If `scopes` is empty.
   * @throws If `taggers` is empty.
   */
  public static apply(props: ApplyResourceTaggersProps): void {
    if (props.scopes.length === 0) {
      throw new Error('scopes must contain at least one scope.');
    }
    if (props.taggers.length === 0) {
      throw new Error('taggers must contain at least one tagger.');
    }

    for (const scope of props.scopes) {
      const aspects = Aspects.of(scope);
      for (const tagger of props.taggers) {
        aspects.add(tagger);
      }
    }
  }

  private readonly resourceTypes: ReadonlySet<string>;
  private readonly tags: Record<string, string> | ConstructResourceTagValues;
  private readonly pathMatcher?: IPathMatcher;
  private readonly onConflict: TagConflict;
  private readonly tagProps?: TagProps;
  private readonly resolver: IAspect;

  /**
   * Creates a tagger aspect from the given configuration.
   *
   * @param props - Resource types, tags, and optional filtering / conflict / TagProps options.
   * @throws If `resourceTypes` is empty.
   * @throws If both `pathFilter` and `pathMatcher` are set.
   * @throws If `onConflict` is not a {@link TagConflict} value.
   */
  constructor(props: ConstructResourceTaggerProps) {
    if (props.resourceTypes.length === 0) {
      throw new Error('resourceTypes must contain at least one resource type.');
    }
    if (props.pathFilter && props.pathMatcher !== undefined) {
      throw new Error('Specify only one of pathFilter or pathMatcher.');
    }
    const onConflict = props.onConflict ?? TagConflict.OVERWRITE;
    if (!knownTagConflicts.includes(onConflict)) {
      throw new Error('onConflict must be keep, overwrite, or error.');
    }

    this.resourceTypes = new Set(props.resourceTypes);
    this.tags = props.tags;
    let pathMatcher = props.pathMatcher;
    if (props.pathFilter) {
      pathMatcher = PathMatcher.prefix(props.pathFilter);
    }
    this.pathMatcher = pathMatcher;
    this.onConflict = onConflict;
    this.tagProps = props.tagProps;
    this.resolver = new ResolveConstructResourceTags(
      this.resourceTypes,
      this.tags,
      this.pathMatcher,
      this.onConflict,
      this.tagProps,
    );
  }

  /**
   * Schedules tag resolution on the scope where this aspect was added.
   * Resolution runs after CDK tag aspects, so parent `Tags.of` values are visible.
   *
   * @param node - Construct visited during aspect traversal.
   * @throws If the scheduled priority would reach read-only aspects.
   */
  public visit(node: IConstruct): void {
    const aspects = Aspects.of(node);
    const index = aspects.applied.findIndex((application) => application.aspect === this);
    if (index < 0) {
      return;
    }

    const priority = tagConflictPriorityBase + index;
    if (priority >= AspectPriority.READONLY) {
      throw new Error('tag conflict aspect priority exhausted.');
    }
    aspects.add(this.resolver, { priority });
  }
}

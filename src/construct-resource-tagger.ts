import { Aspects, type IAspect, type TagProps } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { resolveOnConflict, type TagConflict } from './on-conflict';
import type { IPathMatcher, PathMatcher } from './path-matcher';
import { ResolveConstructResourceTags, type ConstructResourceTagValues } from './resolve-resource-tags';
import { applyAspectPriority } from './tag-aspect-priority';
import { createTagTarget } from './tag-target';

export { TagConflict } from './on-conflict';
export type { ConstructResourceTagValues } from './resolve-resource-tags';

/** Configuration for {@link ConstructResourceTagger.apply}. */
export interface ApplyResourceTaggersProps {
  /**
   * Scopes that receive every tagger.
   * Must contain at least one scope.
   */
  readonly scopes: IConstruct[];
  /**
   * Aspects registered on each scope, in array order.
   * Each tagger is registered at the tag-resolution priority for its index.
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
   * {@link PathMatcher.prefix}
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
 * CDK aspect that applies tags to L1 resources matching configured
 * CloudFormation resource types. It does not check that those keys are present.
 *
 * Register with `Aspects.of(scope).add(new ConstructResourceTagger({ ... }))`.
 * The aspect schedules tag resolution after CDK expands tags and before
 * read-only aspects. {@link ConstructResourceTagger.apply} registers several
 * taggers on one or more scopes.
 */
export class ConstructResourceTagger implements IAspect {
  /**
   * Registers each tagger on every scope at the tag-resolution priority for its index.
   *
   * @param props - Scopes and the taggers to register on each of them.
   * @throws If `scopes` is empty.
   * @throws If `taggers` is empty.
   * @throws If the list is too long to keep resolution before read-only aspects.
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
      props.taggers.forEach((tagger, index) => {
        aspects.add(tagger, { priority: applyAspectPriority(index) });
      });
    }
  }

  private readonly resolver: ResolveConstructResourceTags;

  /**
   * Creates a tagger aspect from the given configuration.
   *
   * @param props - Resource types, tags, and optional filtering / conflict / TagProps options.
   * @throws If `resourceTypes` is empty.
   * @throws If both `pathFilter` and `pathMatcher` are set.
   * @throws If `onConflict` is not a {@link TagConflict} value.
   */
  constructor(props: ConstructResourceTaggerProps) {
    const target = createTagTarget(props);
    this.resolver = new ResolveConstructResourceTags(
      target,
      props.tags,
      resolveOnConflict(props.onConflict),
      props.tagProps,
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

    aspects.add(this.resolver, { priority: applyAspectPriority(index) });
  }
}

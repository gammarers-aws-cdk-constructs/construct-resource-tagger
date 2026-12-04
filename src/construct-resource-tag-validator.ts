import { Aspects, type IAspect } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { CheckResourceTagKeys } from './check-resource-tag-keys';
import type { IPathMatcher, PathMatcher } from './path-matcher';
import { validateAspectPriority } from './tag-aspect-priority';
import { createTagTarget } from './tag-target';

/** Configuration for {@link ConstructResourceTagValidator}. */
export interface ConstructResourceTagValidatorProps {
  /**
   * CloudFormation type names of target L1 resources
   * (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`).
   * Must contain at least one entry.
   */
  readonly resourceTypes: string[];
  /**
   * Tag keys that must be present on each matching L1 resource.
   * Values are not checked. Must contain at least one entry.
   */
  readonly requiredTagKeys: string[];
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
   * Optional matcher that decides whether a construct should be checked.
   * Use {@link PathMatcher.pattern} for regular expressions, or implement
   * {@link IPathMatcher} for a custom predicate.
   *
   * Cannot be combined with {@link pathFilter}.
   */
  readonly pathMatcher?: IPathMatcher;
}

/**
 * CDK aspect that reports missing required tag keys on matching L1 resources.
 * It does not apply tags.
 *
 * Register with `Aspects.of(scope).add(new ConstructResourceTagValidator({ ... }))`.
 * The check runs at CDK's read-only aspect priority, after tag resolution,
 * including when this aspect is registered first. A missing key, or tags that
 * cannot be read, adds an error annotation and synthesis fails.
 */
export class ConstructResourceTagValidator implements IAspect {
  private readonly requiredTagKeys: readonly string[];
  private readonly checker: CheckResourceTagKeys;

  /**
   * Creates a tag validator aspect from the given configuration.
   *
   * @param props - Resource types, required tag keys, and optional path filters.
   * @throws If `resourceTypes` is empty.
   * @throws If `requiredTagKeys` is empty.
   * @throws If both `pathFilter` and `pathMatcher` are set.
   */
  constructor(props: ConstructResourceTagValidatorProps) {
    if (props.resourceTypes.length === 0) {
      throw new Error('resourceTypes must contain at least one resource type.');
    }
    if (props.requiredTagKeys.length === 0) {
      throw new Error('requiredTagKeys must contain at least one tag key.');
    }

    this.requiredTagKeys = [...props.requiredTagKeys];
    this.checker = new CheckResourceTagKeys(createTagTarget(props), () => this.requiredTagKeys);
  }

  /**
   * Schedules the key check on the scope where this aspect was added.
   * The check runs after tag resolution.
   *
   * @param node - Construct visited during aspect traversal.
   */
  public visit(node: IConstruct): void {
    const aspects = Aspects.of(node);
    const index = aspects.applied.findIndex((application) => application.aspect === this);
    if (index < 0) {
      return;
    }

    aspects.add(this.checker, { priority: validateAspectPriority(index) });
  }
}

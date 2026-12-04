import { Aspects, type TagProps } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { CheckResourceTagKeys } from './check-resource-tag-keys';
import { resolveOnConflict, type TagConflict } from './on-conflict';
import type { IPathMatcher } from './path-matcher';
import { ResolveConstructResourceTags, resolveTags, type ConstructResourceTagValues } from './resolve-resource-tags';
import { applyAspectPriority, validateAspectPriority } from './tag-aspect-priority';
import { createTagTarget } from './tag-target';

/** Configuration for {@link ConstructResourceTagPolicy}. */
export interface ConstructResourceTagPolicyProps {
  /**
   * CloudFormation type names of target L1 resources
   * (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`).
   * Must contain at least one entry.
   */
  readonly resourceTypes: string[];
  /**
   * Tag key-value pairs applied to each matching resource, or a function
   * that returns them for that resource. The same keys are required after
   * they are applied. A function may run again for the check.
   */
  readonly tags: Record<string, string> | ConstructResourceTagValues;
  /**
   * Optional construct path prefix matched at `/`-delimited segment
   * boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`,
   * but not `Stack/NonProd`.
   *
   * Cannot be combined with {@link pathMatcher}.
   */
  readonly pathFilter?: string;
  /**
   * Optional matcher that decides whether a construct is selected.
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

/** Configuration for {@link ConstructResourceTagPolicy.apply}. */
export interface ApplyResourceTagPoliciesProps {
  /**
   * Scopes that receive every policy.
   * Must contain at least one scope.
   */
  readonly scopes: IConstruct[];
  /**
   * Policies registered on each scope, in array order.
   * A later policy runs its tag resolution later, so it can replace an equal-priority tag.
   * Each policy checks its keys after resolution.
   * Must contain at least one policy.
   */
  readonly policies: ConstructResourceTagPolicy[];
}

/**
 * One tag rule that applies tags and then checks those keys on the same resources.
 *
 * {@link ConstructResourceTagPolicy.apply} registers resolution before read-only
 * aspects and the key check at CDK's read-only aspect priority. Registering the
 * check first does not hide the tags this policy applies.
 */
export class ConstructResourceTagPolicy {
  /**
   * Registers each policy on every scope.
   * Tag resolution is registered before the key check, and a later policy's
   * resolution runs later.
   *
   * @param props - Scopes and the policies to register on each of them.
   * @throws If `scopes` is empty.
   * @throws If `policies` is empty.
   * @throws If the list is too long to keep resolution before read-only aspects.
   */
  public static apply(props: ApplyResourceTagPoliciesProps): void {
    if (props.scopes.length === 0) {
      throw new Error('scopes must contain at least one scope.');
    }
    if (props.policies.length === 0) {
      throw new Error('policies must contain at least one policy.');
    }

    for (const scope of props.scopes) {
      const aspects = Aspects.of(scope);
      props.policies.forEach((policy, index) => {
        aspects.add(policy.resolver, { priority: applyAspectPriority(index) });
        aspects.add(policy.checker, { priority: validateAspectPriority(index) });
      });
    }
  }

  private readonly resolver: ResolveConstructResourceTags;
  private readonly checker: CheckResourceTagKeys;

  /**
   * Creates a policy from one target, tag map, and conflict mode.
   *
   * @param props - Resource types, tags, and optional path, conflict, and TagProps options.
   * @throws If `resourceTypes` is empty.
   * @throws If both `pathFilter` and `pathMatcher` are set.
   * @throws If `onConflict` is not a {@link TagConflict} value.
   */
  constructor(props: ConstructResourceTagPolicyProps) {
    const target = createTagTarget(props);
    const onConflict = resolveOnConflict(props.onConflict);
    this.resolver = new ResolveConstructResourceTags(target, props.tags, onConflict, props.tagProps);
    this.checker = new CheckResourceTagKeys(target, (node) => Object.keys(resolveTags(props.tags, node)));
  }
}

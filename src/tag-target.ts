import { CfnResource } from 'aws-cdk-lib';
import type { IConstruct } from 'constructs';
import { type IPathMatcher, PathMatcher } from './path-matcher';

/**
 * Resource type and path selection shared by tag resolution and tag checks.
 */
export interface TagTargetProps {
  /**
   * CloudFormation type names of target L1 resources.
   * Must contain at least one entry.
   */
  readonly resourceTypes: string[];
  /**
   * Optional construct path prefix matched at `/`-delimited segment boundaries.
   * Cannot be combined with `pathMatcher`.
   */
  readonly pathFilter?: string;
  /**
   * Optional matcher that decides whether a construct is selected.
   * Cannot be combined with `pathFilter`.
   */
  readonly pathMatcher?: IPathMatcher;
}

/**
 * Parsed resource type set and path matcher.
 */
export interface TagTarget {
  readonly resourceTypes: ReadonlySet<string>;
  readonly pathMatcher?: IPathMatcher;
}

/**
 * Validates and parses a shared tag target.
 *
 * @param props - Resource types and optional path selection.
 * @returns The parsed target.
 * @throws If `resourceTypes` is empty.
 * @throws If both `pathFilter` and `pathMatcher` are set.
 */
export const createTagTarget = (props: TagTargetProps): TagTarget => {
  if (props.resourceTypes.length === 0) {
    throw new Error('resourceTypes must contain at least one resource type.');
  }
  if (props.pathFilter && props.pathMatcher !== undefined) {
    throw new Error('Specify only one of pathFilter or pathMatcher.');
  }

  let pathMatcher = props.pathMatcher;
  if (props.pathFilter) {
    pathMatcher = PathMatcher.prefix(props.pathFilter);
  }
  return {
    resourceTypes: new Set(props.resourceTypes),
    pathMatcher,
  };
};

/**
 * Returns whether `node` is an L1 resource selected by `target`.
 *
 * @param node - Construct visited during aspect traversal.
 * @param target - Resource types and optional path matcher.
 * @returns Whether the aspect should act on `node`.
 */
export const matchesTagTarget = (node: IConstruct, target: TagTarget): boolean => {
  if (!CfnResource.isCfnResource(node)) {
    return false;
  }
  if (!target.resourceTypes.has(node.cfnResourceType)) {
    return false;
  }
  if (target.pathMatcher && !target.pathMatcher.matches(node)) {
    return false;
  }
  return true;
};

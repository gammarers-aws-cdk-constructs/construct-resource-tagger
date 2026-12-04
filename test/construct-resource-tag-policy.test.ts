import { App, Aspects, Stack, TagManager } from 'aws-cdk-lib';
import { Annotations, Match, Template } from 'aws-cdk-lib/assertions';
import { CfnVPC } from 'aws-cdk-lib/aws-ec2';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { Construct, IConstruct } from 'constructs';
import {
  ConstructResourceTagger,
  ConstructResourceTagPolicy,
  ConstructResourceTagValidator,
  TagConflict,
} from '../src';

const tagMatch = (key: string, value: string) =>
  Match.objectLike({ Key: key, Value: value });

const bucketPolicy = (
  tags: ConstructorParameters<typeof ConstructResourceTagPolicy>[0]['tags'],
  extra: Partial<ConstructorParameters<typeof ConstructResourceTagPolicy>[0]> = {},
): ConstructResourceTagPolicy =>
  new ConstructResourceTagPolicy({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags,
    ...extra,
  });

describe('ConstructResourceTagPolicy', () => {
  test('should apply tags before it checks the same keys', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    ConstructResourceTagPolicy.apply({
      scopes: [stack],
      policies: [bucketPolicy({ env: 'prod', team: 'platform' })],
    });
    new CfnBucket(stack, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-apply',
    });

    Template.fromStack(stack).hasResourceProperties('AWS::S3::Bucket', {
      Tags: Match.arrayWith([
        tagMatch('env', 'prod'),
        tagMatch('team', 'platform'),
      ]),
    });
  });

  test('should require the keys returned for each resource', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    const tags = jest.fn((node: IConstruct): Record<string, string> => ({
      id: node.node.id,
    }));
    ConstructResourceTagPolicy.apply({
      scopes: [stack],
      policies: [bucketPolicy(tags)],
    });
    new CfnBucket(stack, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-callback',
    });

    Template.fromStack(stack).hasResourceProperties('AWS::S3::Bucket', {
      Tags: Match.arrayWith([tagMatch('id', 'Bucket')]),
    });
    expect(tags).toHaveBeenCalledTimes(2);
  });

  test('should leave resources outside pathFilter unchanged and unchecked', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    ConstructResourceTagPolicy.apply({
      scopes: [stack],
      policies: [bucketPolicy({ env: 'prod' }, { pathFilter: 'Filtered' })],
    });
    new CfnBucket(stack, 'Outside', {
      bucketName: 'construct-resource-tag-policy-outside',
    });
    const filtered = new Construct(stack, 'Filtered');
    new CfnBucket(filtered, 'Inside', {
      bucketName: 'construct-resource-tag-policy-inside',
    });

    const template = Template.fromStack(stack);
    template.hasResourceProperties('AWS::S3::Bucket', {
      BucketName: 'construct-resource-tag-policy-inside',
      Tags: Match.arrayWith([tagMatch('env', 'prod')]),
    });
    template.hasResourceProperties('AWS::S3::Bucket', {
      BucketName: 'construct-resource-tag-policy-outside',
      Tags: Match.absent(),
    });
  });

  test('should let the later policy replace an equal-priority tag', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    ConstructResourceTagPolicy.apply({
      scopes: [stack],
      policies: [
        bucketPolicy({ env: 'first', owner: 'alice' }),
        bucketPolicy({ env: 'second' }),
      ],
    });
    new CfnBucket(stack, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-later',
    });

    const template = Template.fromStack(stack);
    template.hasResourceProperties('AWS::S3::Bucket', {
      Tags: Match.arrayWith([
        tagMatch('env', 'second'),
        tagMatch('owner', 'alice'),
      ]),
    });
    template.resourcePropertiesCountIs(
      'AWS::S3::Bucket',
      { Tags: Match.arrayWith([tagMatch('env', 'first')]) },
      0,
    );
  });

  test('should register the same policies on each scope', () => {
    const app = new App();
    const prod = new Stack(app, 'Prod');
    const staging = new Stack(app, 'Staging');
    ConstructResourceTagPolicy.apply({
      scopes: [prod, staging],
      policies: [bucketPolicy({ owner: 'platform' })],
    });
    new CfnBucket(prod, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-prod',
    });
    new CfnBucket(staging, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-staging',
    });

    for (const stack of [prod, staging]) {
      Template.fromStack(stack).hasResourceProperties('AWS::S3::Bucket', {
        Tags: Match.arrayWith([tagMatch('owner', 'platform')]),
      });
    }
  });

  test('should not report missing keys when only a tagger is registered', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    Aspects.of(stack).add(new ConstructResourceTagger({
      resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
      tags: { env: 'prod' },
    }));
    new CfnBucket(stack, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-tagger-only',
    });
    new CfnVPC(stack, 'Vpc', { cidrBlock: '10.0.0.0/16' });

    const template = Template.fromStack(stack);
    template.hasResourceProperties('AWS::S3::Bucket', {
      Tags: Match.arrayWith([tagMatch('env', 'prod')]),
    });
    template.hasResourceProperties('AWS::EC2::VPC', {
      Tags: Match.absent(),
    });
  });

  test('should not apply tags when only a validator is registered', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    Aspects.of(stack).add(new ConstructResourceTagValidator({
      resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
      requiredTagKeys: ['env'],
    }));
    const bucket = new CfnBucket(stack, 'Bucket', {
      bucketName: 'construct-resource-tag-policy-validator-only',
    });

    Annotations.fromStack(stack).hasError(
      '/TestStack/Bucket',
      'Missing required tag key "env".',
    );
    expect(TagManager.of(bucket)?.hasTags()).toBe(false);
  });

  test('should throw when scopes is empty', () => {
    expect(() =>
      ConstructResourceTagPolicy.apply({
        scopes: [],
        policies: [bucketPolicy({ env: 'prod' })],
      }),
    ).toThrow('scopes must contain at least one scope.');
  });

  test('should throw when policies is empty', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');

    expect(() =>
      ConstructResourceTagPolicy.apply({
        scopes: [stack],
        policies: [],
      }),
    ).toThrow('policies must contain at least one policy.');
  });

  test('should throw when onConflict is not a known mode', () => {
    expect(() =>
      bucketPolicy({ env: 'prod' }, { onConflict: 'nope' as TagConflict }),
    ).toThrow('onConflict must be keep, overwrite, or error.');
  });
});

import { App, Aspects, Stack, Tags } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import { ConstructResourceTagger, TagConflict } from '../src';

const bucketTagger = (
  extra: Partial<ConstructorParameters<typeof ConstructResourceTagger>[0]> = {},
): ConstructResourceTagger =>
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { env: 'prod' },
    ...extra,
  });

describe('ConstructResourceTagger props', () => {
  test.each<[string, (stack: Stack) => void]>([
    [
      'default overwrite',
      (stack) => {
        Aspects.of(stack).add(bucketTagger());
        new CfnBucket(stack, 'Bucket');
      },
    ],
    [
      'pathFilter',
      (stack) => {
        Aspects.of(stack).add(bucketTagger({ pathFilter: 'Filtered' }));
        new CfnBucket(stack, 'Outside');
        const filtered = new Construct(stack, 'Filtered');
        new CfnBucket(filtered, 'Inside');
      },
    ],
    [
      'onConflict keep',
      (stack) => {
        Aspects.of(stack).add(bucketTagger({
          tags: { env: 'prod', team: 'platform' },
          onConflict: TagConflict.KEEP,
        }));
        const bucket = new CfnBucket(stack, 'Bucket');
        Tags.of(bucket).add('env', 'existing');
      },
    ],
    [
      'tagProps priority',
      (stack) => {
        Aspects.of(stack).add(bucketTagger({
          tagProps: { priority: 300 },
        }));
        const bucket = new CfnBucket(stack, 'Bucket');
        Tags.of(bucket).add('env', 'existing', { priority: 200 });
      },
    ],
    [
      'function tags',
      (stack) => {
        Aspects.of(stack).add(bucketTagger({
          tags: (node) => ({ id: node.node.id }),
        }));
        new CfnBucket(stack, 'Bucket');
      },
    ],
  ])('should match the %s snapshot', (_name, configure) => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    configure(stack);

    expect(Template.fromStack(stack).toJSON()).toMatchSnapshot();
  });
});

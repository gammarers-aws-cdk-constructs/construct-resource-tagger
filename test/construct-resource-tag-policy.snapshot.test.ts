import { App, Stack } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagPolicy } from '../src';

describe('ConstructResourceTagPolicy props', () => {
  test('should match the default policy snapshot', () => {
    const app = new App();
    const stack = new Stack(app, 'TestStack');
    ConstructResourceTagPolicy.apply({
      scopes: [stack],
      policies: [
        new ConstructResourceTagPolicy({
          resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
          tags: { env: 'prod', team: 'platform' },
        }),
      ],
    });
    new CfnBucket(stack, 'Bucket');

    expect(Template.fromStack(stack).toJSON()).toMatchSnapshot();
  });
});

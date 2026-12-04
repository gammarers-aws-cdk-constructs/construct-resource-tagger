# Construct Resource Tagger (CDK v2)

[![npm version](https://img.shields.io/npm/v/construct-resource-tagger?style=flat-square)](https://www.npmjs.com/package/construct-resource-tagger)
[![license](https://img.shields.io/npm/l/construct-resource-tagger?style=flat-square)](https://www.npmjs.com/package/construct-resource-tagger)
[![Node.js](https://img.shields.io/node/v/construct-resource-tagger?style=flat-square)](https://www.npmjs.com/package/construct-resource-tagger)
[![build](https://img.shields.io/github/actions/workflow/status/gammarers-aws-cdk-constructs/construct-resource-tagger/build.yml?label=build&style=flat-square)](https://github.com/gammarers-aws-cdk-constructs/construct-resource-tagger/actions/workflows/build.yml)

[![View on Construct Hub](https://constructs.dev/badge?package=construct-resource-tagger)](https://constructs.dev/packages/construct-resource-tagger)

AWS CDK aspects that apply tags to matching L1 (`CfnResource`) resources during synthesis, and report missing required tag keys.

## Features

- Tag L1 resources that match one or more CloudFormation resource type names
- Apply multiple key-value tags in a single aspect registration
- Derive tag values from each matching construct, such as stack name, construct ID, or path
- Optionally restrict tagging by construct path prefix (`pathFilter`), regular expression, or a custom predicate (`pathMatcher`)
- Choose how an existing tag key is resolved (`onConflict`): keep, overwrite, or error
- Forward CDK `TagProps` such as `priority` and `applyToLaunchedInstances` (`tagProps`)
- Register once on a scope with `Aspects.of(scope).add(...)`
- Register one ordered list of taggers on one or more scopes with `ConstructResourceTagger.apply`
- Register one tag policy that applies tags and then checks those keys (`ConstructResourceTagPolicy.apply`)
- Report missing required tag keys on matching L1 resources with `ConstructResourceTagValidator`
- Leave a construct unchanged when it is not a matching L1 resource, or when its path does not match

## How it works

Register `ConstructResourceTagger` on a scope with `Aspects.of(scope).add(...)`. `ConstructResourceTagger.apply` does the same registration for one ordered list of taggers on every scope in `scopes`. During synthesis, CDK visits each construct in that scope. The aspect selects an L1 resource whose CloudFormation type is listed in `resourceTypes` and, when set, whose path matches `pathFilter` or `pathMatcher`. Tag values come from a fixed map or from a function of that construct.

Conflict resolution runs in a later aspect, after CDK has expanded `Tags.of` onto the resource and before read-only aspects. `onConflict` chooses the result for a key that already exists. `overwrite` (the default) applies the policy value when its priority is greater than or equal to the existing tag. `keep` leaves the existing tag unless the policy priority is strictly higher. `error` fails synthesis when a comparable existing value differs, and also when that value is still an unresolved token. A missing key is added in every mode. `keep` and `error` fail synthesis when the resource has no tag manager. `overwrite` does not add a `Tags` property on resource types that CloudFormation does not tag, such as `AWS::IAM::Policy`.

Constructs that are not L1 resources, whose CloudFormation type is not listed, or whose path does not match, are left unchanged. `tagProps` supplies `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`. With the default conflict mode, a later tagger overwrites the same key when tag priorities are equal.

`ConstructResourceTagPolicy` stores the resource types, path filter, and tags once. `ConstructResourceTagPolicy.apply` registers tag resolution before read-only aspects, then registers the key check at CDK's read-only aspect priority. The check requires the keys that policy applied on that resource. A function passed as `tags` may run again for the check. `ConstructResourceTagValidator` only checks `requiredTagKeys`. Its check also runs at the read-only priority, so a validator registered before a tagger still sees the applied tags. `ConstructResourceTagger` only applies tags. A missing key, or tags that cannot be read, adds an error annotation and synthesis fails. Resources of other types, and resources outside `pathFilter` or `pathMatcher`, are left unchanged.

## Installation

### npm

```bash
npm install construct-resource-tagger
```

### yarn

```bash
yarn add construct-resource-tagger
```

### pnpm

```bash
pnpm add construct-resource-tagger
```

`aws-cdk-lib` and `constructs` are peer dependencies and must be installed in your project.

## Usage

### Minimal deployable app

Place this in the CDK app entry, such as `bin/app.ts`. The aspect does not create resources. The stack below creates one bucket so the tags are visible after deploy.

```typescript
import { App, Aspects, Stack } from 'aws-cdk-lib';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagger } from 'construct-resource-tagger';

const app = new App();
const stack = new Stack(app, 'MyStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: {
      env: 'prod',
      team: 'platform',
    },
  }),
);

new CfnBucket(stack, 'Bucket', {
  bucketName: 'my-example-bucket',
});

app.synth();
```

Deploy checklist:

1. Install this package and peers (`aws-cdk-lib`, `constructs`) in your CDK app.
2. Choose a globally unique `bucketName`. Change `resourceTypes` and the L1 resource when you are not tagging an S3 bucket.
3. From the CDK app: `npx cdk deploy MyStack`

### Dynamic tag values

Pass a function as `tags` to derive values from each matching construct. The function is called once per L1 resource that passes the resource type and path filters:

```typescript
import { Aspects, Stack } from 'aws-cdk-lib';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagger } from 'construct-resource-tagger';

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: (node) => ({
      stack: Stack.of(node).stackName,
      id: node.node.id,
      path: node.node.path,
    }),
  }),
);
```

### Multiple resource types

Pass multiple CloudFormation type names when the same tags should apply to several L1 resource types:

```typescript
import { CfnTable } from 'aws-cdk-lib/aws-dynamodb';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { CfnQueue } from 'aws-cdk-lib/aws-sqs';

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [
      CfnBucket.CFN_RESOURCE_TYPE_NAME,
      CfnTable.CFN_RESOURCE_TYPE_NAME,
      CfnQueue.CFN_RESOURCE_TYPE_NAME,
    ],
    tags: {
      env: 'prod',
      team: 'platform',
    },
  }),
);
```

### Several taggers and scopes

`ConstructResourceTagger.apply` registers one ordered list of taggers on every scope in `scopes`. Use it when the same taggers should apply to more than one stack, or when several taggers should be registered together. Taggers run in array order. When two taggers set the same key with equal priority, the later tagger wins.

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { CfnQueue } from 'aws-cdk-lib/aws-sqs';
import { ConstructResourceTagger } from 'construct-resource-tagger';

ConstructResourceTagger.apply({
  scopes: [prodStack, stagingStack],
  taggers: [
    new ConstructResourceTagger({
      resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
      tags: { owner: 'platform' },
    }),
    new ConstructResourceTagger({
      resourceTypes: [CfnQueue.CFN_RESOURCE_TYPE_NAME],
      tags: { team: 'platform' },
    }),
  ],
});
```

### Scoped tagging with `pathFilter`

When you only want to tag resources under a specific part of the construct tree, set `pathFilter` to a path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `MyStack/Prod` and `MyStack/Prod/Bucket`, but not `MyStack/NonProd`:

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

const nested = new Construct(stack, 'DataPlane');

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { tier: 'data' },
    pathFilter: 'DataPlane',
  }),
);

new CfnBucket(stack, 'Outside', { bucketName: 'outside-bucket' }); // not tagged
new CfnBucket(nested, 'Inside', { bucketName: 'inside-bucket' }); // tagged
```

### Regular expressions and custom predicates with `pathMatcher`

For matching that a path prefix cannot express, pass `pathMatcher` instead of `pathFilter` (the two options cannot be combined).

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagger, PathMatcher } from 'construct-resource-tagger';

// Regular expression against node.path
Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { env: 'prod' },
    pathMatcher: PathMatcher.pattern('(^|/)Prod(/|$)'),
  }),
);

// Custom predicate
Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { tier: 'data' },
    pathMatcher: {
      matches: (node) => node.node.scope?.node.id === 'DataPlane',
    },
  }),
);
```

### Respecting existing tags

`onConflict` defaults to `overwrite`. `keep` leaves an existing tag when its priority is greater than or equal to the policy priority, and adds keys that are absent.

Tags written directly on a CloudFormation resource use CDK priority 50. The policy priority defaults to 100, so `keep` with the default priority still replaces those property tags. Set `tagProps.priority` to 50 or lower to keep them:

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagger, TagConflict } from 'construct-resource-tagger';

new CfnBucket(stack, 'Bucket', {
  bucketName: 'my-example-bucket',
  tags: [{ key: 'env', value: 'staging' }],
});

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { env: 'prod', team: 'platform' },
    onConflict: TagConflict.KEEP,
    tagProps: { priority: 50 },
  }),
);

// env stays "staging"; team is added as "platform"
```

`error` fails synthesis when the existing value differs from the policy value. Use it when a conflicting tag should stop the deploy instead of being kept or replaced.

### Tag priority and other `TagProps`

Pass CDK [`TagProps`](https://docs.aws.amazon.com/cdk/api/v2/docs/aws-cdk-lib.TagProps.html) through `tagProps`. Use `priority` when organizational policies must win over lower-priority tags, or set `applyToLaunchedInstances` for Auto Scaling groups:

```typescript
import { CfnAutoScalingGroup } from 'aws-cdk-lib/aws-autoscaling';
import { CfnBucket } from 'aws-cdk-lib/aws-s3';

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    tags: { env: 'prod' },
    tagProps: { priority: 300 },
  }),
);

Aspects.of(stack).add(
  new ConstructResourceTagger({
    resourceTypes: [CfnAutoScalingGroup.CFN_RESOURCE_TYPE_NAME],
    tags: { env: 'prod' },
    tagProps: { applyToLaunchedInstances: false },
  }),
);
```

### Require tag keys

`ConstructResourceTagPolicy.apply` applies the tags and then checks that those keys are present. The check runs after tag resolution, including when several policies are registered together:

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagPolicy } from 'construct-resource-tagger';

ConstructResourceTagPolicy.apply({
  scopes: [stack],
  policies: [
    new ConstructResourceTagPolicy({
      resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
      tags: { env: 'prod', team: 'platform' },
    }),
  ],
});
```

`ConstructResourceTagValidator` checks keys only and does not apply tags. Use it when the keys come from somewhere other than one policy:

```typescript
import { CfnBucket } from 'aws-cdk-lib/aws-s3';
import { ConstructResourceTagValidator } from 'construct-resource-tagger';

Aspects.of(stack).add(
  new ConstructResourceTagValidator({
    resourceTypes: [CfnBucket.CFN_RESOURCE_TYPE_NAME],
    requiredTagKeys: ['env', 'team'],
  }),
);
```

## Options

`ConstructResourceTagger` accepts the following options.

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `resourceTypes` | `string[]` | Yes | CloudFormation type names (for example `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry. |
| `tags` | `Record<string, string> \| ConstructResourceTagValues` | Yes | Tag key-value pairs, or a function called once per matching resource. The function receives the construct so values can use stack name, construct ID, or path |
| `pathFilter` | `string` | No | When set, only resources whose construct path matches this prefix at `/`-delimited segment boundaries are tagged. Cannot be combined with `pathMatcher`. |
| `pathMatcher` | `IPathMatcher` | No | Custom path matcher (`PathMatcher.pattern(...)` or `{ matches: (node) => boolean }`). Cannot be combined with `pathFilter`. |
| `onConflict` | `TagConflict` | No | `keep` leaves an existing tag unless the policy priority is higher. `overwrite` applies the policy tag when its priority is greater than or equal to the existing tag (default). `error` fails synthesis when a comparable existing value differs |
| `tagProps` | `TagProps` | No | Priority and resource-type options for each applied tag, such as `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes` |

`ConstructResourceTagger.apply` accepts the following options.

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `scopes` | `IConstruct[]` | Yes | Scopes that receive every tagger. Must contain at least one scope. |
| `taggers` | `ConstructResourceTagger[]` | Yes | Aspects registered on each scope, in array order, at the tag-resolution priority for each index. With the default conflict mode, a later tagger overwrites the same key when tag priorities are equal. Must contain at least one tagger. |

`ConstructResourceTagPolicy` accepts the same `resourceTypes`, `tags`, `pathFilter`, `pathMatcher`, `onConflict`, and `tagProps` values as `ConstructResourceTagger`. The keys it applies are the keys it checks.

`ConstructResourceTagPolicy.apply` accepts the following options.

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `scopes` | `IConstruct[]` | Yes | Scopes that receive every policy. Must contain at least one scope. |
| `policies` | `ConstructResourceTagPolicy[]` | Yes | Policies registered on each scope, in array order. Tag resolution runs before the key check. A later policy can replace an equal-priority tag. Must contain at least one policy. |

`ConstructResourceTagValidator` accepts the following options.

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `resourceTypes` | `string[]` | Yes | CloudFormation type names (for example `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry. |
| `requiredTagKeys` | `string[]` | Yes | Tag keys that must be present on each matching resource. Values are not checked. Must contain at least one entry. |
| `pathFilter` | `string` | No | When set, only resources whose construct path matches this prefix at `/`-delimited segment boundaries are checked. Cannot be combined with `pathMatcher`. |
| `pathMatcher` | `IPathMatcher` | No | Custom path matcher (`PathMatcher.pattern(...)` or `{ matches: (node) => boolean }`). Cannot be combined with `pathFilter`. |

## API

See [API.md](./API.md).

## Requirements

- Node.js `>= 20.0.0`
- `aws-cdk-lib` `^2.232.0`
- `constructs` `^10.5.1`

## License

This project is licensed under the Apache-2.0 License.

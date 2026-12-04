# API Reference <a name="API Reference" id="api-reference"></a>


## Structs <a name="Structs" id="Structs"></a>

### ApplyResourceTaggersProps <a name="ApplyResourceTaggersProps" id="construct-resource-tagger.ApplyResourceTaggersProps"></a>

Configuration for {@link ConstructResourceTagger.apply}.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ApplyResourceTaggersProps.Initializer"></a>

```typescript
import { ApplyResourceTaggersProps } from 'construct-resource-tagger'

const applyResourceTaggersProps: ApplyResourceTaggersProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ApplyResourceTaggersProps.property.scopes">scopes</a></code> | <code>constructs.IConstruct[]</code> | Scopes that receive every tagger. |
| <code><a href="#construct-resource-tagger.ApplyResourceTaggersProps.property.taggers">taggers</a></code> | <code><a href="#construct-resource-tagger.ConstructResourceTagger">ConstructResourceTagger</a>[]</code> | Aspects registered on each scope, in array order. |

---

##### `scopes`<sup>Required</sup> <a name="scopes" id="construct-resource-tagger.ApplyResourceTaggersProps.property.scopes"></a>

```typescript
public readonly scopes: IConstruct[];
```

- *Type:* constructs.IConstruct[]

Scopes that receive every tagger.

Must contain at least one scope.

---

##### `taggers`<sup>Required</sup> <a name="taggers" id="construct-resource-tagger.ApplyResourceTaggersProps.property.taggers"></a>

```typescript
public readonly taggers: ConstructResourceTagger[];
```

- *Type:* <a href="#construct-resource-tagger.ConstructResourceTagger">ConstructResourceTagger</a>[]

Aspects registered on each scope, in array order.

Each tagger is registered at the tag-resolution priority for its index.
With the default conflict mode, a later tagger overwrites the same tag key when priorities are equal.
Must contain at least one tagger.

---

### ApplyResourceTagPoliciesProps <a name="ApplyResourceTagPoliciesProps" id="construct-resource-tagger.ApplyResourceTagPoliciesProps"></a>

Configuration for {@link ConstructResourceTagPolicy.apply}.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ApplyResourceTagPoliciesProps.Initializer"></a>

```typescript
import { ApplyResourceTagPoliciesProps } from 'construct-resource-tagger'

const applyResourceTagPoliciesProps: ApplyResourceTagPoliciesProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ApplyResourceTagPoliciesProps.property.policies">policies</a></code> | <code><a href="#construct-resource-tagger.ConstructResourceTagPolicy">ConstructResourceTagPolicy</a>[]</code> | Policies registered on each scope, in array order. |
| <code><a href="#construct-resource-tagger.ApplyResourceTagPoliciesProps.property.scopes">scopes</a></code> | <code>constructs.IConstruct[]</code> | Scopes that receive every policy. |

---

##### `policies`<sup>Required</sup> <a name="policies" id="construct-resource-tagger.ApplyResourceTagPoliciesProps.property.policies"></a>

```typescript
public readonly policies: ConstructResourceTagPolicy[];
```

- *Type:* <a href="#construct-resource-tagger.ConstructResourceTagPolicy">ConstructResourceTagPolicy</a>[]

Policies registered on each scope, in array order.

A later policy runs its tag resolution later, so it can replace an equal-priority tag.
Each policy checks its keys after resolution.
Must contain at least one policy.

---

##### `scopes`<sup>Required</sup> <a name="scopes" id="construct-resource-tagger.ApplyResourceTagPoliciesProps.property.scopes"></a>

```typescript
public readonly scopes: IConstruct[];
```

- *Type:* constructs.IConstruct[]

Scopes that receive every policy.

Must contain at least one scope.

---

### ConstructResourceTaggerProps <a name="ConstructResourceTaggerProps" id="construct-resource-tagger.ConstructResourceTaggerProps"></a>

Configuration for {@link ConstructResourceTagger}.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ConstructResourceTaggerProps.Initializer"></a>

```typescript
import { ConstructResourceTaggerProps } from 'construct-resource-tagger'

const constructResourceTaggerProps: ConstructResourceTaggerProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.resourceTypes">resourceTypes</a></code> | <code>string[]</code> | CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry. |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.tags">tags</a></code> | <code>{[ key: string ]: string} \| <a href="#construct-resource-tagger.ConstructResourceTagValues">ConstructResourceTagValues</a></code> | Tag key-value pairs applied to each matching resource, or a function that returns them for that resource. |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.onConflict">onConflict</a></code> | <code><a href="#construct-resource-tagger.TagConflict">TagConflict</a></code> | How to resolve a tag key that already exists after CDK expands tags. |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.pathFilter">pathFilter</a></code> | <code>string</code> | Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`. |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.pathMatcher">pathMatcher</a></code> | <code><a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a></code> | Optional matcher that decides whether a construct should be tagged. |
| <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps.property.tagProps">tagProps</a></code> | <code>aws-cdk-lib.TagProps</code> | Options forwarded when a tag is applied, such as `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`. |

---

##### `resourceTypes`<sup>Required</sup> <a name="resourceTypes" id="construct-resource-tagger.ConstructResourceTaggerProps.property.resourceTypes"></a>

```typescript
public readonly resourceTypes: string[];
```

- *Type:* string[]

CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry.

---

##### `tags`<sup>Required</sup> <a name="tags" id="construct-resource-tagger.ConstructResourceTaggerProps.property.tags"></a>

```typescript
public readonly tags: {[ key: string ]: string} | ConstructResourceTagValues;
```

- *Type:* {[ key: string ]: string} | <a href="#construct-resource-tagger.ConstructResourceTagValues">ConstructResourceTagValues</a>

Tag key-value pairs applied to each matching resource, or a function that returns them for that resource.

The function runs once per L1
resource that passes the resource type and path filters.

---

##### `onConflict`<sup>Optional</sup> <a name="onConflict" id="construct-resource-tagger.ConstructResourceTaggerProps.property.onConflict"></a>

```typescript
public readonly onConflict: TagConflict;
```

- *Type:* <a href="#construct-resource-tagger.TagConflict">TagConflict</a>
- *Default:* TagConflict.OVERWRITE

How to resolve a tag key that already exists after CDK expands tags.

---

##### `pathFilter`<sup>Optional</sup> <a name="pathFilter" id="construct-resource-tagger.ConstructResourceTaggerProps.property.pathFilter"></a>

```typescript
public readonly pathFilter: string;
```

- *Type:* string

Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`.

Cannot be combined with {@link pathMatcher}.

{@link PathMatcher.prefix}

---

##### `pathMatcher`<sup>Optional</sup> <a name="pathMatcher" id="construct-resource-tagger.ConstructResourceTaggerProps.property.pathMatcher"></a>

```typescript
public readonly pathMatcher: IPathMatcher;
```

- *Type:* <a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a>

Optional matcher that decides whether a construct should be tagged.

Use {@link PathMatcher.pattern} for regular expressions, or implement
{@link IPathMatcher} for a custom predicate.

Cannot be combined with {@link pathFilter}.

---

##### `tagProps`<sup>Optional</sup> <a name="tagProps" id="construct-resource-tagger.ConstructResourceTaggerProps.property.tagProps"></a>

```typescript
public readonly tagProps: TagProps;
```

- *Type:* aws-cdk-lib.TagProps

Options forwarded when a tag is applied, such as `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`.

> [TagProps](TagProps)

---

### ConstructResourceTagPolicyProps <a name="ConstructResourceTagPolicyProps" id="construct-resource-tagger.ConstructResourceTagPolicyProps"></a>

Configuration for {@link ConstructResourceTagPolicy}.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ConstructResourceTagPolicyProps.Initializer"></a>

```typescript
import { ConstructResourceTagPolicyProps } from 'construct-resource-tagger'

const constructResourceTagPolicyProps: ConstructResourceTagPolicyProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.resourceTypes">resourceTypes</a></code> | <code>string[]</code> | CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.tags">tags</a></code> | <code>{[ key: string ]: string} \| <a href="#construct-resource-tagger.ConstructResourceTagValues">ConstructResourceTagValues</a></code> | Tag key-value pairs applied to each matching resource, or a function that returns them for that resource. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.onConflict">onConflict</a></code> | <code><a href="#construct-resource-tagger.TagConflict">TagConflict</a></code> | How to resolve a tag key that already exists after CDK expands tags. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.pathFilter">pathFilter</a></code> | <code>string</code> | Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.pathMatcher">pathMatcher</a></code> | <code><a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a></code> | Optional matcher that decides whether a construct is selected. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps.property.tagProps">tagProps</a></code> | <code>aws-cdk-lib.TagProps</code> | Options forwarded when a tag is applied, such as `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`. |

---

##### `resourceTypes`<sup>Required</sup> <a name="resourceTypes" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.resourceTypes"></a>

```typescript
public readonly resourceTypes: string[];
```

- *Type:* string[]

CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry.

---

##### `tags`<sup>Required</sup> <a name="tags" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.tags"></a>

```typescript
public readonly tags: {[ key: string ]: string} | ConstructResourceTagValues;
```

- *Type:* {[ key: string ]: string} | <a href="#construct-resource-tagger.ConstructResourceTagValues">ConstructResourceTagValues</a>

Tag key-value pairs applied to each matching resource, or a function that returns them for that resource.

The same keys are required after
they are applied. A function may run again for the check.

---

##### `onConflict`<sup>Optional</sup> <a name="onConflict" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.onConflict"></a>

```typescript
public readonly onConflict: TagConflict;
```

- *Type:* <a href="#construct-resource-tagger.TagConflict">TagConflict</a>
- *Default:* TagConflict.OVERWRITE

How to resolve a tag key that already exists after CDK expands tags.

---

##### `pathFilter`<sup>Optional</sup> <a name="pathFilter" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.pathFilter"></a>

```typescript
public readonly pathFilter: string;
```

- *Type:* string

Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`.

Cannot be combined with {@link pathMatcher}.

---

##### `pathMatcher`<sup>Optional</sup> <a name="pathMatcher" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.pathMatcher"></a>

```typescript
public readonly pathMatcher: IPathMatcher;
```

- *Type:* <a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a>

Optional matcher that decides whether a construct is selected.

Cannot be combined with {@link pathFilter}.

---

##### `tagProps`<sup>Optional</sup> <a name="tagProps" id="construct-resource-tagger.ConstructResourceTagPolicyProps.property.tagProps"></a>

```typescript
public readonly tagProps: TagProps;
```

- *Type:* aws-cdk-lib.TagProps

Options forwarded when a tag is applied, such as `priority`, `applyToLaunchedInstances`, `includeResourceTypes`, and `excludeResourceTypes`.

> [TagProps](TagProps)

---

### ConstructResourceTagValidatorProps <a name="ConstructResourceTagValidatorProps" id="construct-resource-tagger.ConstructResourceTagValidatorProps"></a>

Configuration for {@link ConstructResourceTagValidator}.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ConstructResourceTagValidatorProps.Initializer"></a>

```typescript
import { ConstructResourceTagValidatorProps } from 'construct-resource-tagger'

const constructResourceTagValidatorProps: ConstructResourceTagValidatorProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidatorProps.property.requiredTagKeys">requiredTagKeys</a></code> | <code>string[]</code> | Tag keys that must be present on each matching L1 resource. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidatorProps.property.resourceTypes">resourceTypes</a></code> | <code>string[]</code> | CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidatorProps.property.pathFilter">pathFilter</a></code> | <code>string</code> | Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`. |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidatorProps.property.pathMatcher">pathMatcher</a></code> | <code><a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a></code> | Optional matcher that decides whether a construct should be checked. |

---

##### `requiredTagKeys`<sup>Required</sup> <a name="requiredTagKeys" id="construct-resource-tagger.ConstructResourceTagValidatorProps.property.requiredTagKeys"></a>

```typescript
public readonly requiredTagKeys: string[];
```

- *Type:* string[]

Tag keys that must be present on each matching L1 resource.

Values are not checked. Must contain at least one entry.

---

##### `resourceTypes`<sup>Required</sup> <a name="resourceTypes" id="construct-resource-tagger.ConstructResourceTagValidatorProps.property.resourceTypes"></a>

```typescript
public readonly resourceTypes: string[];
```

- *Type:* string[]

CloudFormation type names of target L1 resources (for example, `CfnBucket.CFN_RESOURCE_TYPE_NAME`). Must contain at least one entry.

---

##### `pathFilter`<sup>Optional</sup> <a name="pathFilter" id="construct-resource-tagger.ConstructResourceTagValidatorProps.property.pathFilter"></a>

```typescript
public readonly pathFilter: string;
```

- *Type:* string

Optional construct path prefix matched at `/`-delimited segment boundaries. `"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not `Stack/NonProd`.

Cannot be combined with {@link pathMatcher}.

{@link PathMatcher.prefix}

---

##### `pathMatcher`<sup>Optional</sup> <a name="pathMatcher" id="construct-resource-tagger.ConstructResourceTagValidatorProps.property.pathMatcher"></a>

```typescript
public readonly pathMatcher: IPathMatcher;
```

- *Type:* <a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a>

Optional matcher that decides whether a construct should be checked.

Use {@link PathMatcher.pattern} for regular expressions, or implement
{@link IPathMatcher} for a custom predicate.

Cannot be combined with {@link pathFilter}.

---

### ConstructResourceTagValues <a name="ConstructResourceTagValues" id="construct-resource-tagger.ConstructResourceTagValues"></a>

Builds tag key-value pairs for one matching construct.

Stack name, construct ID, and path are available on `node`.

#### Initializer <a name="Initializer" id="construct-resource-tagger.ConstructResourceTagValues.Initializer"></a>

```typescript
import { ConstructResourceTagValues } from 'construct-resource-tagger'

const constructResourceTagValues: ConstructResourceTagValues = { ... }
```


## Classes <a name="Classes" id="Classes"></a>

### ConstructResourceTagger <a name="ConstructResourceTagger" id="construct-resource-tagger.ConstructResourceTagger"></a>

- *Implements:* aws-cdk-lib.IAspect

CDK aspect that applies tags to L1 resources matching configured CloudFormation resource types.

It does not check that those keys are present.

Register with `Aspects.of(scope).add(new ConstructResourceTagger({ ... }))`.
The aspect schedules tag resolution after CDK expands tags and before
read-only aspects. {@link ConstructResourceTagger.apply} registers several
taggers on one or more scopes.

#### Initializers <a name="Initializers" id="construct-resource-tagger.ConstructResourceTagger.Initializer"></a>

```typescript
import { ConstructResourceTagger } from 'construct-resource-tagger'

new ConstructResourceTagger(props: ConstructResourceTaggerProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagger.Initializer.parameter.props">props</a></code> | <code><a href="#construct-resource-tagger.ConstructResourceTaggerProps">ConstructResourceTaggerProps</a></code> | - Resource types, tags, and optional filtering / conflict / TagProps options. |

---

##### `props`<sup>Required</sup> <a name="props" id="construct-resource-tagger.ConstructResourceTagger.Initializer.parameter.props"></a>

- *Type:* <a href="#construct-resource-tagger.ConstructResourceTaggerProps">ConstructResourceTaggerProps</a>

Resource types, tags, and optional filtering / conflict / TagProps options.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagger.visit">visit</a></code> | Schedules tag resolution on the scope where this aspect was added. |

---

##### `visit` <a name="visit" id="construct-resource-tagger.ConstructResourceTagger.visit"></a>

```typescript
public visit(node: IConstruct): void
```

Schedules tag resolution on the scope where this aspect was added.

Resolution runs after CDK tag aspects, so parent `Tags.of` values are visible.

###### `node`<sup>Required</sup> <a name="node" id="construct-resource-tagger.ConstructResourceTagger.visit.parameter.node"></a>

- *Type:* constructs.IConstruct

Construct visited during aspect traversal.

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagger.apply">apply</a></code> | Registers each tagger on every scope at the tag-resolution priority for its index. |

---

##### `apply` <a name="apply" id="construct-resource-tagger.ConstructResourceTagger.apply"></a>

```typescript
import { ConstructResourceTagger } from 'construct-resource-tagger'

ConstructResourceTagger.apply(props: ApplyResourceTaggersProps)
```

Registers each tagger on every scope at the tag-resolution priority for its index.

###### `props`<sup>Required</sup> <a name="props" id="construct-resource-tagger.ConstructResourceTagger.apply.parameter.props"></a>

- *Type:* <a href="#construct-resource-tagger.ApplyResourceTaggersProps">ApplyResourceTaggersProps</a>

Scopes and the taggers to register on each of them.

---



### ConstructResourceTagPolicy <a name="ConstructResourceTagPolicy" id="construct-resource-tagger.ConstructResourceTagPolicy"></a>

One tag rule that applies tags and then checks those keys on the same resources.

{@link ConstructResourceTagPolicy.apply} registers resolution before read-only
aspects and the key check at CDK's read-only aspect priority. Registering the
check first does not hide the tags this policy applies.

#### Initializers <a name="Initializers" id="construct-resource-tagger.ConstructResourceTagPolicy.Initializer"></a>

```typescript
import { ConstructResourceTagPolicy } from 'construct-resource-tagger'

new ConstructResourceTagPolicy(props: ConstructResourceTagPolicyProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicy.Initializer.parameter.props">props</a></code> | <code><a href="#construct-resource-tagger.ConstructResourceTagPolicyProps">ConstructResourceTagPolicyProps</a></code> | - Resource types, tags, and optional path, conflict, and TagProps options. |

---

##### `props`<sup>Required</sup> <a name="props" id="construct-resource-tagger.ConstructResourceTagPolicy.Initializer.parameter.props"></a>

- *Type:* <a href="#construct-resource-tagger.ConstructResourceTagPolicyProps">ConstructResourceTagPolicyProps</a>

Resource types, tags, and optional path, conflict, and TagProps options.

---


#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagPolicy.apply">apply</a></code> | Registers each policy on every scope. |

---

##### `apply` <a name="apply" id="construct-resource-tagger.ConstructResourceTagPolicy.apply"></a>

```typescript
import { ConstructResourceTagPolicy } from 'construct-resource-tagger'

ConstructResourceTagPolicy.apply(props: ApplyResourceTagPoliciesProps)
```

Registers each policy on every scope.

Tag resolution is registered before the key check, and a later policy's
resolution runs later.

###### `props`<sup>Required</sup> <a name="props" id="construct-resource-tagger.ConstructResourceTagPolicy.apply.parameter.props"></a>

- *Type:* <a href="#construct-resource-tagger.ApplyResourceTagPoliciesProps">ApplyResourceTagPoliciesProps</a>

Scopes and the policies to register on each of them.

---



### ConstructResourceTagValidator <a name="ConstructResourceTagValidator" id="construct-resource-tagger.ConstructResourceTagValidator"></a>

- *Implements:* aws-cdk-lib.IAspect

CDK aspect that reports missing required tag keys on matching L1 resources. It does not apply tags.

Register with `Aspects.of(scope).add(new ConstructResourceTagValidator({ ... }))`.
The check runs at CDK's read-only aspect priority, after tag resolution,
including when this aspect is registered first. A missing key, or tags that
cannot be read, adds an error annotation and synthesis fails.

#### Initializers <a name="Initializers" id="construct-resource-tagger.ConstructResourceTagValidator.Initializer"></a>

```typescript
import { ConstructResourceTagValidator } from 'construct-resource-tagger'

new ConstructResourceTagValidator(props: ConstructResourceTagValidatorProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidator.Initializer.parameter.props">props</a></code> | <code><a href="#construct-resource-tagger.ConstructResourceTagValidatorProps">ConstructResourceTagValidatorProps</a></code> | - Resource types, required tag keys, and optional path filters. |

---

##### `props`<sup>Required</sup> <a name="props" id="construct-resource-tagger.ConstructResourceTagValidator.Initializer.parameter.props"></a>

- *Type:* <a href="#construct-resource-tagger.ConstructResourceTagValidatorProps">ConstructResourceTagValidatorProps</a>

Resource types, required tag keys, and optional path filters.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.ConstructResourceTagValidator.visit">visit</a></code> | Schedules the key check on the scope where this aspect was added. |

---

##### `visit` <a name="visit" id="construct-resource-tagger.ConstructResourceTagValidator.visit"></a>

```typescript
public visit(node: IConstruct): void
```

Schedules the key check on the scope where this aspect was added.

The check runs after tag resolution.

###### `node`<sup>Required</sup> <a name="node" id="construct-resource-tagger.ConstructResourceTagValidator.visit.parameter.node"></a>

- *Type:* constructs.IConstruct

Construct visited during aspect traversal.

---




### PathMatcher <a name="PathMatcher" id="construct-resource-tagger.PathMatcher"></a>

- *Implements:* <a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a>

Built-in {@link IPathMatcher} implementations for construct path matching.

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.PathMatcher.matches">matches</a></code> | Returns whether the aspect should act on `node`. |

---

##### `matches` <a name="matches" id="construct-resource-tagger.PathMatcher.matches"></a>

```typescript
public matches(node: IConstruct): boolean
```

Returns whether the aspect should act on `node`.

###### `node`<sup>Required</sup> <a name="node" id="construct-resource-tagger.PathMatcher.matches.parameter.node"></a>

- *Type:* constructs.IConstruct

Construct visited during aspect traversal.

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.PathMatcher.pattern">pattern</a></code> | Match when the construct path matches a JavaScript regular expression. |
| <code><a href="#construct-resource-tagger.PathMatcher.prefix">prefix</a></code> | Match when `prefix` appears as a contiguous sequence of construct path segments. |

---

##### `pattern` <a name="pattern" id="construct-resource-tagger.PathMatcher.pattern"></a>

```typescript
import { PathMatcher } from 'construct-resource-tagger'

PathMatcher.pattern(pattern: string)
```

Match when the construct path matches a JavaScript regular expression.

###### `pattern`<sup>Required</sup> <a name="pattern" id="construct-resource-tagger.PathMatcher.pattern.parameter.pattern"></a>

- *Type:* string

Regular expression source tested against `node.path`.

---

##### `prefix` <a name="prefix" id="construct-resource-tagger.PathMatcher.prefix"></a>

```typescript
import { PathMatcher } from 'construct-resource-tagger'

PathMatcher.prefix(prefix: string)
```

Match when `prefix` appears as a contiguous sequence of construct path segments.

`"Prod"` matches `Stack/Prod` and `Stack/Prod/Bucket`, but not
`Stack/NonProd`.

###### `prefix`<sup>Required</sup> <a name="prefix" id="construct-resource-tagger.PathMatcher.prefix.parameter.prefix"></a>

- *Type:* string

Path segments to match (for example `Prod` or `App/Prod`).

---



## Protocols <a name="Protocols" id="Protocols"></a>

### IPathMatcher <a name="IPathMatcher" id="construct-resource-tagger.IPathMatcher"></a>

- *Implemented By:* <a href="#construct-resource-tagger.PathMatcher">PathMatcher</a>, <a href="#construct-resource-tagger.IPathMatcher">IPathMatcher</a>

Decides whether a construct is selected based on its location in the construct tree.

{@link construct-resource-tagger.ConstructResourceTagger } applies tags to a selected construct.
{@link construct-resource-tagger.ConstructResourceTagValidator } checks required tag keys on a selected construct.

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.IPathMatcher.matches">matches</a></code> | Returns whether the aspect should act on `node`. |

---

##### `matches` <a name="matches" id="construct-resource-tagger.IPathMatcher.matches"></a>

```typescript
public matches(node: IConstruct): boolean
```

Returns whether the aspect should act on `node`.

###### `node`<sup>Required</sup> <a name="node" id="construct-resource-tagger.IPathMatcher.matches.parameter.node"></a>

- *Type:* constructs.IConstruct

Construct visited during aspect traversal.

---


## Enums <a name="Enums" id="Enums"></a>

### TagConflict <a name="TagConflict" id="construct-resource-tagger.TagConflict"></a>

What to do when a matching resource already has one of the configured tag keys.

The decision runs after CDK has expanded `Tags.of` onto the resource.

#### Members <a name="Members" id="Members"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#construct-resource-tagger.TagConflict.KEEP">KEEP</a></code> | Leave the existing tag unless this aspect's priority is strictly higher. |
| <code><a href="#construct-resource-tagger.TagConflict.OVERWRITE">OVERWRITE</a></code> | Apply this aspect's value when its priority is greater than or equal to the existing tag. |
| <code><a href="#construct-resource-tagger.TagConflict.ERROR">ERROR</a></code> | Fail synthesis when a comparable existing value differs. |

---

##### `KEEP` <a name="KEEP" id="construct-resource-tagger.TagConflict.KEEP"></a>

Leave the existing tag unless this aspect's priority is strictly higher.

A missing key is added.

---


##### `OVERWRITE` <a name="OVERWRITE" id="construct-resource-tagger.TagConflict.OVERWRITE"></a>

Apply this aspect's value when its priority is greater than or equal to the existing tag.

---


##### `ERROR` <a name="ERROR" id="construct-resource-tagger.TagConflict.ERROR"></a>

Fail synthesis when a comparable existing value differs.

A missing key is added. An unresolved existing value fails synthesis.

---


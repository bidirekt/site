---
title: Objects
seoTitle: "Object schemas in Bidirekt contracts: properties and names"
description: How properties describes the members of an object schema, and which property and schema names a contract file accepts.
---

`properties` maps each member name to its own node, nested as deep as the body is:

```yaml
Pet:
  type: object
  properties:
    owner:
      type: object
      properties:
        name:
          type: string
```

An `object` without `properties`, or with `properties: {}`, is rejected:

```error title="publish error"
contract validation failed
  - petstore_web.yaml: object schema without properties at schemas Pet properties metadata, declare the keys you read, or use "type: map" with "values" if the keys vary
```

The fix is to declare the keys that arrive in the body. The side that reads the body marks each key its code does not read with `optional: true`, and the side that produces the body declares the keys its code sends ([Which side decides](../contracts/the-contract-file.md#which-side-decides)). When the keys vary, both sides write a `map` with `values` instead ([Maps](arrays-and-maps.md#maps)).

Here `petstore_web` only counts a pet's `vaccinations`. Each vaccination arrives with a `name` and a `date`, and the code reads neither:

```yaml
Pet:
  type: object
  properties:
    vaccinations:
      type: array
      items:
        type: object
        properties:
          name:
            type: string
            optional: true
          date:
            type: string
            optional: true
```

## Names

A property name, a schema name or the key of a [union member](enums-and-unions.md#unions) is written as the body has it, such as `content-type`, `@type`, `$ref`, `first name` or `user.name`, except `__typename`, which is reserved to GraphQL: it is an `enum` of type names ([Reading the type name](../graphql/resources.md#reading-the-type-name)), rejected with another type and in a schema of a Bidirekt contract file that a REST resource reaches. An [OpenAPI document](../rest/openapi.md) may name a property `__typename`.

`.`, `[`, `]`, `{`, `}`, `(` and `)` also write the paths the broker compares and shows ([Reading a property block](../ship/can-i-deploy.md#reading-a-property-block)), so where a name holds one of them, the path writes it between quotes: a property in brackets, `Pet["user.name"]` and `$.owner["first.name"]`, a schema name in brackets at the start, `["com.acme.Card"].number`, and a member in parentheses, `Order.payment("card.v2")`. A name without these characters is never quoted. A consumer that declares `user.name` matches a provider that declares `user.name`, whichever side writes it in YAML or in an [OpenAPI document](../rest/openapi.md).

A name must not be empty, and must not contain `;` or control characters. Such a name is rejected at publish:

```error title="publish error"
contract validation failed
  - petstore_api.yaml: invalid property name "a;b" at schemas Pet properties, must not contain ";" or control characters
```

An empty name is rejected with `must not be empty`. When the name is a typo, rename the property to the key the body really has. When the body really has a fixed key with `;` or a control character, leave that key out of the contract: a property no side declares is not checked ([Which side decides](../contracts/the-contract-file.md#which-side-decides)). Keys that vary go in a `map`, whose keys are not property names ([Maps](arrays-and-maps.md#maps)). A schema name lives only in the contract, so the fix for a schema name is to rename the schema.

Schema names are unique across the YAML files of a publish, while the types of a GraphQL schema have names of their own ([Several files](../contracts/the-contract-file.md#several-files)), and a schema that no resource, `ref` or `arguments` names is accepted but never compared ([What is not compared](../contracts/the-contract-file.md#what-is-not-compared)).

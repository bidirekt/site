---
title: OpenAPI
seoTitle: "Contract testing with OpenAPI: publish the provider's document"
description: "How a REST provider publishes the OpenAPI 3.0, 3.1 or 3.2 document it already has as its contract: what converts, how unions and inline bodies are named, and the errors."
---

A REST provider that already has an OpenAPI document publishes it as its contract, in place of a `provides.rest` block. The broker converts its operations into REST resources and its schemas into Bidirekt schemas, and its consumers keep writing their YAML contract file as before: a consumer that reads `GET /pets/* response 200` matches the same resource whether the provider declares it in YAML or in OpenAPI.

## Publish the document

Put the document in the `contracts/` folder, as YAML (`.yaml` or `.yml`) or JSON (`.json`), and publish as usual:

```
contracts/
  openapi.yaml
```

```
$ bidirekt publish --participant petstore_api --version 1.4.0
petstore_api contract publish successful
```

The broker recognizes the document by its `openapi` key, so it needs no `contract: bidirekt` ([File rules](../contracts/the-contract-file.md#file-rules)). It stores the document as it was sent, and the admin shows it that way; only the converted resources and schemas are compared. [`validate`](../ship/validate.md) checks it the same way.

The versions are 3.0, 3.1 and 3.2. Any other version is rejected:

```error title="publish error"
contract validation failed
  - contracts/openapi.yaml: OpenAPI 2.5 is not supported: use 3.0, 3.1 or 3.2
```

A Swagger 2.0 document is rejected with `Swagger 2.0 is not supported: convert it to OpenAPI 3.x`.

### One document, bundled

A publish holds one OpenAPI document, and the files after the first, in alphabetical order, are rejected with `a second OpenAPI document, the first is contracts/openapi.yaml: send one per publish`.

A `$ref` points inside the document: to `components` (`schemas`, `responses`, `requestBodies`, `pathItems`), to a path item, or deeper, as `#/components/schemas/Pet/properties/owner`. A deeper `$ref` becomes its own schema, named after the pointer: `Pet/properties/owner`, the name a can-i-deploy line shows. A `$ref` to another file or to a URL is rejected:

```error title="publish error"
contract validation failed
  - contracts/openapi.yaml: "$ref: ./schemas/pet.yaml" points outside the document at paths /pets get responses 200 content application/json schema: bundle it first (redocly bundle)
```

A document split over several files is bundled into one before it is published, for example with Redocly CLI, https://redocly.com/docs/cli/commands/bundle:

```
$ npx @redocly/cli bundle api/openapi.yaml -o contracts/openapi.yaml
```

A `$ref` to a place the document does not have is rejected with `"$ref: #/components/schemas/Pett" points to nothing`, followed by where it is.

### Beside YAML contract files

The OpenAPI document is the provider's REST contract, so a YAML file of the same publish that declares `provides.rest` is rejected:

```error title="publish error"
contract validation failed
  - contracts/petstore_api.yaml: provides.rest conflicts with the OpenAPI contracts/openapi.yaml, which is this provider's REST contract
```

The same publish may still carry YAML files with `consumes`, for the providers this service calls, and `provides.graphql`. A service that writes its contract with the [TypeScript SDK](../contracts/typescript-sdk.md), the [PHP SDK](../contracts/php-sdk.md) or the [Go SDK](../contracts/go-sdk.md) and has an OpenAPI document declares no REST provides in the code, so `contracts/generated.yaml` carries no `provides.rest`: it still declares what the service calls (`consumes`) and its `provides.graphql`, and the OpenAPI document declares the REST API it provides.

## Operations become resources

Each request body and each response of an operation becomes the REST resource that YAML would declare for it ([Resources](resources.md)):

```yaml
openapi: 3.1.0
info:
  title: petstore_api
  version: 1.4.0
servers:
  - url: https://api.petstore.example/v1
paths:
  /pets/{petId}:
    get:
      responses:
        '200':
          description: The pet
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Pet'
        '404':
          description: No such pet
components:
  schemas:
    Pet:
      type: object
      properties:
        petId:
          type: integer
        name:
          type: string
      required:
        - petId
        - name
```

declares the same two resources as

```yaml
contract: bidirekt
provides:
  rest:
    /pets/*:
      get:
        responses:
          200: Pet
          404: ~
```

with the same `Pet`.

- **Endpoints.** The endpoint is the key under `paths`, without the `servers` URL: `/pets/{petId}` above is `/pets/*`, not `/v1/pets/*`. A segment that is one whole parameter, `{petId}`, becomes `*`. A segment that mixes a parameter with text, or holds a character other than letters, digits, `.`, `_`, `~` and `-`, is rejected: `path "/pets/{petId}.json" has segment "{petId}.json", which is neither text nor a whole {parameter}`. Two paths that become the same endpoint, such as `/pets/{id}` and `/pets/{name}`, declare the same resources twice: `duplicate resource "provides GET /pets/* 200", declared at paths /pets/{name} get responses 200 and at paths /pets/{id} get responses 200`.
- **Methods.** `get`, `post`, `put`, `patch`, `delete` and `query` are converted; `head`, `options`, `trace` and `additionalOperations` are not.
- **Statuses.** A status from 100 to 599 is a response resource. `default` and ranges such as `2XX` are not carried, so a consumer that declares a status the document covers only with `default` breaks with `petstore_web reads response 404, but petstore_api answers only 200` ([Resource breaks](breaks.md#every-break)). An operation whose only response is `default` declares no response, so without a request body its method is not provided at all: `petstore_web calls GET /pets/*, but petstore_api doesn't provide it`. A provider lists the statuses its code returns, as in YAML ([Which statuses to declare](resources.md#which-statuses-to-declare)).
- **Bodies.** The media type is read without its parameters, so `application/json; charset=utf-8` is `application/json`. `application/json` is taken first, then the first `+json` type in alphabetical order, then `*/*` or `application/*`, which many generators write for JSON. A body with only other types, such as a form or a multipart body, is not carried: a request body is then left out, and so is a response. A media type without `schema` is [`any`](../schemas/types.md#any), and a response without `content`, such as a `204`, is `~` ([Bodies not described](resources.md#bodies-not-described)). `requestBody.required: false` is ignored.
- **Not carried.** Parameters (path, query, header, cookie), `servers`, `security`, examples and streamed items, as YAML has no key for them ([What is not compared](resources.md#what-is-not-compared)). Keys starting with `x-` are skipped.

## Schemas

Every schema construct that has a Bidirekt equivalent converts with the same meaning, and what checks values, not shapes, is not carried:

| OpenAPI | Bidirekt |
|---|---|
| `object`, or no `type`, with `properties` | `object`; a property not listed in `required` is `optional: true`; a name in `required` without a property is ignored |
| `properties` with `additionalProperties` | `object`; `additionalProperties` is not carried |
| `object` without `properties`, with or without `additionalProperties: true` | `map` with `values: {type: any}` |
| `additionalProperties: <schema>` without `properties` | `map` with those `values` |
| `{}`, with no type and no properties | [`any`](../schemas/types.md#any) |
| `array` with `items` / without `items` | `array` / `array` of `any` |
| `string`, `boolean`, `integer` | the same type |
| `number` / `number` with `format: float` or `double` | `number` / `float`; other formats are not carried |
| `enum` of strings / `const` string | `enum` / `enum` with one member |
| `enum` or `const` of another type | the base type, without its values |
| `null` in an `enum`, `nullable: true`, `type: [X, "null"]`, a `{type: "null"}` member of `oneOf` or `anyOf` | `nullable: true` on the rest |
| `allOf` | what every member allows: objects merge into one object with the properties and `required` of every member, and a nested `$ref` stays a `ref`, so a model that refers to itself converts; other members keep the narrower schema, so `allOf: [{type: string}, {format: uuid}]` is `string` and `allOf: [{$ref: Status}, {description: …}]` is `ref: Status` |
| `allOf`, `oneOf` or `anyOf` with one member, once `null` is removed | that member: `allOf: [{$ref: Pet}]` with `nullable` is `ref: Pet` with `nullable` |
| `oneOf`, `anyOf`, a `type` list | a `union` ([Alternatives become unions](#alternatives-become-unions)) |
| `properties` beside `oneOf` or `anyOf` | a union that declares those properties ([Fields of a union](../schemas/enums-and-unions.md#fields-of-a-union)) |
| keywords beside a `$ref` (3.1) | only nullability |
| `$ref: '#/components/schemas/Pet'` | `ref: Pet` |
| `readOnly` / `writeOnly` property | only in responses / only in requests |
| `description`, `example`, `examples`, `pattern`, `minimum`, `maximum`, `minLength`, `default`, `not`, `if`/`then`/`else`, and the other checks of values | not carried |

A property that several members of an `allOf` declare keeps the narrower schema: `enum` over `string`, `integer` or `float` over `number`, an object over a `map`, and an inline `enum: [cat]` over a `$ref` to an enum of `cat` and `dog`. Two `$ref`s to different objects, such as `Dog` and `Pet`, give the one that already is what both allow, or else a schema named `Dog & Pet` with what both allow. A member with only `format: float` or `double` makes a `number` a `float`, and one with `format: int32` or `int64` makes it an `integer`. Arrays and maps compare their items and values the same way. Only types that exclude each other, such as `string` and `integer`, are rejected, with one violation per property: `allOf declares "id" as integer and string at components schemas Dog allOf`. A document whose `allOf`s need more than 10,000 such intersections is refused at the `allOf` where the limit runs out: `allOf intersections grow without bound at components schemas Dog allOf: simplify the recursive allOf`.

Component and property names keep their spelling. A name that holds `.`, `[`, `]`, `{`, `}`, `(` or `)` is written quoted in a path, as `Pet["user.name"]` ([Names](../schemas/objects.md#names)).

### List every property the provider sends in `required`

The reader decides what a body must hold ([Which side decides](../contracts/the-contract-file.md#which-side-decides)), and a property missing from `required` is optional, a promise that it may be missing. A consumer that requires that property then breaks, even when the provider's code always sends it:

```error title="can-i-deploy output"
Pet.status — petstore_api provides it only sometimes, but petstore_web requires it
  → petstore_api: always provide it
  → petstore_web: handle its absence in the code, then mark it optional there
    · GET /pets/* response 200 at "$.status" (petstore_web: Pet.status)
```

So list in `required` every property the code always sends, and leave out only the ones it may leave out.

## Alternatives become unions

`oneOf`, `anyOf` and a `type` list become a [`union`](../schemas/enums-and-unions.md#unions). A consumer names the members it reads by their key, so each member gets a key from the best hint the document gives, the same at every publish. The first row that applies gives the key:

| Hint in the document | Member key |
|---|---|
| `discriminator.mapping: {card: CardPayment}`, or `{card: '#/components/schemas/CardPayment'}` | `card` |
| an inline member whose discriminator property is `const: card`, or an `enum` with only `card` | `card` |
| `$ref: '#/components/schemas/CardPayment'` | `CardPayment` |
| an inline member with `title: card` | `card` |
| a primitive member, `type: string`, or an entry of `type: [string, integer]` | its Bidirekt type: `string`, or `float` for `number` with `format: double` |
| none | its position, from 1: `1`, `2` |

Two primitive members that are the same become one member. Two members that would get the same key from any row get their positions instead.

`type: [string, integer]` and `oneOf: [{type: string}, {type: integer}]` are both a union of `string` and `integer`, which a consumer reads with [primitive members](../schemas/enums-and-unions.md#primitive-members); with `"null"` in the list, the union is nullable. A consumer names a `$ref` member, a `title` member or a positional member with `ref` to its own schema, under the same key:

```yaml
Order:
  type: object
  properties:
    payment:
      type: union
      members:
        card:
          ref: CardPayment
```

The members compare as any union: by key, and a member that only the provider declares never breaks ([How they compare](../schemas/enums-and-unions.md#how-they-compare)).

### Inheritance

A base schema with a `discriminator`, and children that start with `allOf: [{$ref: Pet}, …]`, is inheritance. A `$ref` to the base becomes a union of its children: each member is the base merged with the child, keyed by `mapping`, or else by the child's schema name. The children are the ones `mapping` lists, or else every component whose `allOf` refers to the base. In responses the union declares the base's properties, so a consumer that reads the base as an object, with only its own fields, reads them without listing the members ([Fields of a union](../schemas/enums-and-unions.md#fields-of-a-union)).

A `$ref` straight to a child is the merged child, and a base with a `discriminator` and no children stays a plain object.

In a request body the provider reads the union, so a consumer that sends to an inheritance base declares a union with the members it sends:

```yaml
NewPet:
  type: union
  members:
    dog:
      ref: Dog
```

A consumer that sends a plain object there gets a type mismatch, as any object against a union.

## Bodies without a name

A body whose schema is written inline, with no component name, is named after its operation, so a report points the provider to the place to edit: `<METHOD> <path> <status>` for a response, such as `GET /owners/{ownerId}/pet 200`, and `<METHOD> <path> request` for a request, such as `POST /pets request`. The path is the key under `paths`, as written. The name is quoted where it holds `.`, `[`, `]`, `{`, `}`, `(` or `)`:

```error title="can-i-deploy output"
Pet — petstore_web reads it as object, but petstore_api provides array<object>
  → petstore_web: read it as array<object>
  → petstore_api: provide it as object there
    · GET /owners/*/pet response 200 at the body (petstore_api: ["GET /owners/{ownerId}/pet 200"])
```

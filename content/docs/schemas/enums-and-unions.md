---
title: Enums and unions
seoTitle: "Enums and unions in Bidirekt contracts: members and comparison"
description: How members lists the values of an enum and the schemas of a union, what each rejects, and how the two sides compare them.
---

An `enum` is a string with a fixed list of values, and a `union` is a value that has the shape of one of several named schemas or primitives. Both list what they hold under `members`, a key that no other type takes ([Types](types.md#types-and-their-keys)).

## Enums

`members` lists the values of an enum:

```yaml
Pet:
  type: object
  properties:
    status:
      type: enum
      members: [available, pending, sold]
```

describes

```json
{ "status": "sold" }
```

`members` is a list of at least one value, each a string that is not empty, none written twice. An enum holds only strings: a property that takes one of a few numbers is an `integer`. The values are data, not names: they never become part of a property such as `$.status`, so they may hold any character except NUL. `optional` and `nullable` work as on any other property ([Optional and nullable](optional-and-nullable.md)).

A list that breaks these rules is rejected at publish:

- without `members`: `"type: enum" needs "members" at schemas Pet properties status: list its values`
- with `members: []`: `"members" is empty at schemas Pet properties status: list at least one value`
- with a value written twice: `value "sold" is repeated in "members" at schemas Pet properties status`
- with a value that is not a string, such as `1`, an empty one, or one that holds NUL: `each value in "members" must be non-empty text at schemas Pet properties status`

## Unions

`members` maps the key of each member to the schema it has, with `ref`. Here a payment is a card or cash:

```yaml
Order:
  type: object
  properties:
    payment:
      type: union
      members:
        card:
          ref: CardPayment
        cash:
          ref: CashPayment
CardPayment:
  type: object
  properties:
    number:
      type: string
CashPayment:
  type: object
  properties:
    amount:
      type: number
```

describes a card payment such as

```json
{ "payment": { "method": "card", "number": "4111 1111 1111 1111" } }
```

The key of a member, `card` or `cash`, is its identity in the body: in REST, the value of the field that tells the members apart, here `method`. There is no `discriminator` key: when the code reads that field, it is a property of each member's schema like any other.

`members` is a map of at least one key, and each member holds either only a `ref` to a schema declared under `schemas`, or only the `type` of a primitive. A member key follows the rule of a property name ([Names](objects.md#names)). A report writes a member as `(<key>)` right after its union: `$.payment(card).number` in a property, `Order.payment(card)` in a field, and `Payment(card)` when the union is the whole schema `Payment`; a key that holds `.`, `[`, `]`, `{`, `}`, `(` or `)` is quoted, as in `Order.payment("card.v2")` ([Reading a property block](../ship/can-i-deploy.md#reading-a-property-block)).

### Primitive members

A member can be one of the primitives `string`, `integer`, `float`, `number` or `boolean`, written inline with only its `type`, and its key is that type. Here an `id` is a string or an integer:

```yaml
Pet:
  type: object
  properties:
    id:
      type: union
      members:
        string:
          type: string
        integer:
          type: integer
```

describes both

```json
{ "id": "a1b2" }
```

and

```json
{ "id": 42 }
```

This is how a consumer reads an OpenAPI provider's `type: [string, integer]` ([REST: OpenAPI](../rest/openapi.md#alternatives-become-unions)). A break inside a primitive member is written at that member, as `$.id(string)`. Any other type is not written inline: an `object`, an `array`, a `map`, an `enum`, a `union`, `any` or a `scalar` is declared under `schemas` and named with `ref`. GraphQL has no unions of scalars, so a primitive member is rejected in a schema that a GraphQL resource reaches: `GraphQL has no unions of scalars: member "string" needs a ref at schemas Pet properties id`.

A union that breaks these rules is rejected at publish:

- without `members`: `"type: union" needs "members" at schemas Order properties payment: map each key to a ref or an inline primitive`
- with `members: {}`: `"members" is empty at schemas Order properties payment: list at least one member`
- with a member that has neither `ref` nor `type`: `member "card" needs a "ref" to a schema at schemas Order properties payment`
- with an inline member that is not a primitive, as `card: {type: object, …}`: `member "card" is written inline as object at schemas Order properties payment: only string, integer, float, number or boolean can be, use ref`
- with an inline primitive whose key is not its type, as `code: {type: string}`: `inline member "code" must be named after its type, "string" at schemas Order properties payment`
- with `;` or a control character in a member key: `member key "card;x" must not contain ";" or control characters at schemas Order properties payment`

Any other key in a member, such as `nullable` or `ref` beside `type`, is an unknown key, and a `ref` to a name that no schema declares is rejected as any `ref` is ([References](references.md)).

### Fields of a union

A union can also declare `properties`: the fields every member has. A side that reads the value as an `object` reads those fields, without listing the members:

```yaml
Pet:
  type: union
  properties:
    name:
      type: string
  members:
    dog:
      ref: Dog
    cat:
      ref: Cat
```

A consumer that reads `Pet` as an `object` with `name` from this provider does not break, and one that reads a field the union does not declare breaks as with any object. This is how a consumer reads the base of an OpenAPI inheritance ([REST: OpenAPI](../rest/openapi.md#inheritance)) and a GraphQL interface ([Unions and interfaces](../graphql/resources.md#unions-and-interfaces)).

## How they compare

Two rules decide ([Which side decides](../contracts/the-contract-file.md#which-side-decides)):

- **The side that reads a body decides if what it receives fits.** A `string` reader accepts an `enum`, and an `enum` reader of a `string` is a type mismatch. An enum against any other type is a type mismatch too, and so is a union against anything but a union, except that an `object` reader accepts a union that declares `properties` ([Fields of a union](#fields-of-a-union)). In GraphQL, an `object` reader also accepts a union when it reads only `__typename`, whose names must then be members of the union ([Reading the type name](../graphql/resources.md#reading-the-type-name)). A report prints their types as `enum` and `union`, without their values or members.
- **The provider owns how a property is provided.** Every value and member that the consumer declares must be declared by the provider, whichever side produces the body. A value or a member that only the provider declares never breaks.

When the consumer produces the body (in REST, a request):

| Consumer | Provider | Result |
|---|---|---|
| enum `pending` | `string` | compatible |
| `string` | enum `pending`, `sold` | type mismatch |
| enum `pending`, `sold` | enum `pending` | break: `sold` is missing in the provider |
| enum `pending` | enum `pending`, `sold` | compatible |

When the provider produces the body (in REST, a response):

| Consumer | Provider | Result |
|---|---|---|
| enum `pending` | `string` | type mismatch |
| `string` | enum `pending`, `adopted` | compatible |
| enum `pending`, `adopted` | enum `pending` | break: `adopted` is missing in the provider |
| enum `pending` | enum `pending`, `adopted` | compatible |

Between two unions, every member key that the consumer declares must exist in the provider, and a member that both sides declare compares as any schema: a property inside it breaks as any property, at `$.payment(card).number`. A provider that adds `cash` to `payment` breaks no consumer, and a consumer that reads `cash` from a provider without it gets `petstore_web reads "cash", but petstore_api doesn't provide it`.

Each value or member missing in the provider is a break of its own, with the fixes of each side in [Property breaks](../ship/property-breaks.md#enum-values-and-union-members).

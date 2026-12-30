---
title: can-i-deploy
seoTitle: "bidirekt can-i-deploy: check a version before you deploy"
description: Ask whether a version can go to an environment, read the report line by line, and fix each break. Exits 1 when the answer is no.
---

`can-i-deploy` is the broker's answer to one question: can this version of this participant be deployed to this environment without breaking anything deployed there? To answer it, the broker takes the [snapshot](../concepts/how-the-broker-works.md#snapshot) behind the version and compares it with every [counterpart](../concepts/how-the-broker-works.md#counterpart) in the environment.

The answer is yes only if every counterpart is compatible; nothing to check means yes, so a participant that only provides, with no consumer of it deployed in the environment, passes. A pipeline gates its deployment on this answer.

## The command

```
$ bidirekt can-i-deploy petstore_web --version 2.3.0 --environment production
petstore_web 2.3.0 can be deployed to production
compared with: petstore_api, petstore_reviews
```

- `participant`: the participant you are about to deploy.
- `--version`: the published version you are about to deploy.
- `--environment`: where you are about to deploy it.

It exits `0` when the answer is yes and `1` when it is no; the report goes to stdout either way. Errors that stop the check go to stderr, checked in this order, each after `cannot query can-i-deploy from broker:`:

1. `participant not found`: the participant does not exist.
2. `petstore_web is decommissioned`: it was [decommissioned](../start/use-the-admin.md#decommission-a-participant) in every environment where it ran.
3. `contract not found`: the version was never published.
4. `environment not found`: the environment does not exist.
5. `petstore_web is decommissioned in production`: it was decommissioned in this environment.

## The report

A yes, as in [The command](#the-command), is followed by the counterparts deployed in the environment that it compared with, in alphabetical order, or by `nothing deployed in production to compare with` when there were none. A no is followed by one block per counterpart that is not compatible, with the version of it deployed in the environment; the version is left out when it is not deployed there. A GraphQL graph is a counterpart made of its subgraphs, so its block names the version of each one deployed there, as `petstore_graph (petstore_api 1.4.0 + petstore_reviews 2.0.0, deployed):` ([Graphs](../graphql/graphs.md#consuming-a-graph)):

```
$ bidirekt can-i-deploy petstore_web --version 2.3.0 --environment production
petstore_web 2.3.0 cannot be deployed to production

petstore_api (1.4.0, deployed):
  POST /pets/*/adopt
    response 200:
      - petstore_web reads response 200, but petstore_api answers only 204
        → petstore_web: read response 204
        → petstore_api: answer 200
  Pet.status — petstore_web reads it, but petstore_api doesn't provide it (2 places)
    → petstore_web: stop reading it, or handle its absence in the code and mark it optional
    → petstore_api: provide it
      · GET /pets response 200 at "$[].status"
      · GET /pets/* response 200 at "$.status"
  Pet.weight — petstore_web reads it as string, but petstore_api provides float (2 places)
    → petstore_web: read it as float
    → petstore_api: provide it as string there
      · GET /pets response 200 at "$[].weight" (petstore_api: Pet.weight)
      · GET /pets/* response 200 at "$.weight" (petstore_api: Pet.weight)

petstore_reviews (0.9.0, deployed):
  GET /reviews/summary
    response 200:
      - petstore_web calls GET /reviews/summary, but petstore_reviews doesn't provide it
        → petstore_web: stop calling it
        → petstore_reviews: publish it
```

Each break is one line, written from the side of `<participant>`, the participant under check, against `<counterpart>`, the counterpart it breaks. Below it come the fixes, one line per side, the fix of `<participant>` first. The breaks of a resource come first, under the resource they are about ([REST: Resource breaks](../rest/breaks.md), [GraphQL: Breaks](../graphql/breaks.md)).

A participant that calls a provider with no deployment in the environment gets `petstore_web calls GET /pets/*, but petstore_api is not deployed in production`, with the fix `petstore_api: deploy it to production first` ([REST: Every break](../rest/breaks.md#every-break), [GraphQL: Every break](../graphql/breaks.md#every-break)).

Then the breaks of a property, one block per field, break and fix, in alphabetical order of the field. A block holds one break: the break and its fixes once, then every place where it happens, one line per resource and property. ` (<N> places)` is left out when there is one place:

```
<field> — <break> (<N> places)
  → <participant>: <fix>
  → <counterpart>: <fix> there
    · <resource> at "<property>" (<counterpart>: <counterpart field>)
```

A fix is a change in the code first, then in the contract, so that the contract keeps describing what the code does. `<counterpart field>` is the field of `<counterpart>` at that property, the place to edit in its contract, and ` there` points the fix of `<counterpart>` at it; both are left out when `<counterpart>` has no field there. A GraphQL place also leaves out ` (<counterpart>: <counterpart field>)` when it is the block's `<field>`, as when both sides name it `Pet.name`. `<resource>` is the resource as its kind writes it ([REST: Resource breaks](../rest/breaks.md#in-the-report), [GraphQL: Breaks](../graphql/breaks.md#in-the-report)). Every property break and its fixes are in [Property breaks](property-breaks.md).

A difference inside a schema used in several places, or inside a recursive schema, is one block with its places, one per resource that reaches it; `<property>` is one of the properties that reach it there. A block holds only bodies the provider produces or only bodies the consumer produces: the same difference in one of each is two blocks, each with its own break and fixes.

## Reading a property block

`<property>` is written from the root of the body: `$.owner.name` for a member, `$[].photoUrl` for a member of each array item, `$.pets{}.name` for a member of each map value, `$.payment(card).number` for a member inside the `card` member of the union `payment`, `$.owner["first.name"]` for a member whose name holds `.`, `[`, `]`, `{`, `}`, `(` or `)` ([Names](../schemas/objects.md#names)); the root itself prints as `the body`, without quotes. The path is printed between quotes as it is, without escaping the quotes inside it: `at "$.owner["first.name"]"`. An array type prints its item type, such as `array<object>`, a map type its value type, such as `map<object>`, and an enum or a union prints as `enum` or `union`, without its values or members ([Enums and unions](../schemas/enums-and-unions.md)). A GraphQL break writes its places and types as GraphQL does, with the root as `"$"` and types such as `[String!]!` ([GraphQL: In the report](../graphql/breaks.md#in-the-report)).

`<field>` is the field of `<participant>` at that path: the schema name and the path inside that schema, the place to edit in the participant's own contract. `Pet.vaccinations[].name` is a member of each array item, `PetsByName{}.name` a member of each map value, `Order.payment(card)` the `card` member of the union `payment`, or `Payment(card)` when the union is the whole schema `Payment`, and at the root it is only the schema name:

```error title="can-i-deploy output"
Owner.address.city — petstore_web reads it, but petstore_api doesn't provide it
  → petstore_web: stop reading it, or handle its absence in the code and mark it optional
  → petstore_api: provide it
    · GET /pets/* response 200 at "$.owner.address.city"
Pet — petstore_web reads it as object, but petstore_api provides array<object>
  → petstore_web: read it as array<object>
  → petstore_api: provide it as object there
    · GET /owners/*/pet response 200 at the body (petstore_api: Pets)
```

When `<participant>` has no field at that path, as in the `doesn't provide it, but` and `doesn't send it, but` blocks, the block is named by the field of `<counterpart>`. Which side's required properties count is in [Which side decides](../contracts/the-contract-file.md#which-side-decides).

---
seoTitle: "Bidirekt documentation: contract testing with can-i-deploy"
description: "Learn Bidirekt: declare what each service provides and consumes, publish to a broker, and ask can-i-deploy before every deploy. Start here."
---

# Bidirekt

Bidirekt is a [declarative, static, bidirectional](concepts/why-bidirectional.md) contract testing tool. Each side of an integration declares, in a small contract file, the resources it provides and the resources it consumes, each with the schemas of its bodies.

## How it works

Bidirekt has two parts: the `bidirekt` CLI, which every pipeline and developer machine runs, and the broker, one server with its Postgres database: the hosted one at https://bidirekt.cloud, or your own. The broker stores every published contract and records which version is deployed to which environment. Before a deployment, `bidirekt can-i-deploy` asks it one question: can this version go to this environment without breaking anything that is already there? The broker answers by comparing the declarations, so no service needs to be running.

## Where to start

- **To learn by doing:** follow [Getting started](start/getting-started.md), on the hosted broker.
- **To put it in your project now:** run [Try on your project](start/try.md); your coding agent or an SDK ([TypeScript](contracts/typescript-sdk.md), [PHP](contracts/php-sdk.md), [Go](contracts/go-sdk.md)) writes the contracts.
- **To know why it works this way:** [Why bidirectional](concepts/why-bidirectional.md), then [How the broker works](concepts/how-the-broker-works.md).
- **To wire it into CI:** [Use in CI](ship/ci.md) and [can-i-deploy](ship/can-i-deploy.md).
- **When a report says you broke something:** [REST breaks](rest/breaks.md), [GraphQL breaks](graphql/breaks.md), [Property breaks](ship/property-breaks.md).
- **To see it work without an account (Docker only):** run the [Demo](start/demo.md).
- **To run your own broker:** [Run the broker](start/run-the-broker.md) and [Use the admin](start/use-the-admin.md).

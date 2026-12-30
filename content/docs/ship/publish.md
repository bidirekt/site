---
title: publish
seoTitle: "bidirekt publish: upload contract files as a version"
description: "Publish one or more contract files as a version of a participant: arguments, the contracts/ folder, limits and validation errors."
---

```
$ bidirekt publish --participant petstore_api --version 1.4.0
petstore_api contract publish successful
```

## Arguments

- `contracts folder or file...`: the [contracts folder](#the-contracts-folder), contract files: Bidirekt YAML (`.yaml` or `.yml`), an OpenAPI document (`.yaml`, `.yml` or `.json`, [REST: OpenAPI](../rest/openapi.md)) or GraphQL schemas (`.graphql`, `.graphqls` or `.gql`), in any mix. Without any, `publish` reads the `contracts/` folder of the current directory. All of them publish together as one contract ([Several files](../contracts/the-contract-file.md#several-files)).
- `--participant`: the participant the contract belongs to. It must exist, or the publish fails with `participant "petstore_api" not found → create it with: bidirekt create-participant petstore_api`, before the broker checks any file. A participant [decommissioned](../start/use-the-admin.md#decommission-a-participant) in every environment where it ran can't publish: `cannot post contract to broker: petstore_api is decommissioned`, also before any file.
- `--version`: any label, usually a commit hash or a release tag. Publish from a commit that holds the contract files: a version never changes, so files that are not committed yet should not take the hash of the commit before them. Commit first, then publish. A version with whitespace or a control character anywhere is refused with `cannot post contract to broker: version "1.0 beta" has whitespace or a control character`; build metadata, as in `1.0.0+build.5`, is accepted ([Version](../concepts/how-the-broker-works.md#version)).

## The contracts folder

A folder you pass must be named `contracts`, such as `contracts/`, or `api/contracts/` when several services publish from one directory. Everything in it is the contract: it is read with its subfolders, and only its `.yaml`, `.yml`, `.json`, `.graphql`, `.graphqls` and `.gql` files count; a contracts folder without any fails with `no contract files (.yaml, .yml, .json, .graphql, .graphqls, .gql) in folder: "./notes/contracts"`.

With no argument, `publish` reads `contracts/` in the current directory. Without that folder it fails with `no contract files given and no contracts/ folder here`.

A folder with another name is refused, so that files beside the contract, such as a client's GraphQL queries, are never sent by mistake: `docs/ is not the contracts folder: pass its files by name, or move them to contracts/`. A subfolder of the contracts folder passed alone is refused too: `api/contracts/schemas/ is inside the contracts folder: pass api/contracts/ instead`.

Contract files can also be passed by name, alone or next to the folder, in any order. A subgraph whose schema lives with its code passes it next to the folder:

```
$ bidirekt publish contracts/ src/schema.graphql --participant petstore_reviews --version 2.0.0
petstore_reviews contract publish successful
```

The files are read in alphabetical order, and a file reached twice, such as a file passed on its own and again through its folder, is read once, under the name the first argument gives it. A file found in a folder is named by the folder and its path inside it, so `./contracts/` gives `contracts/rest/pets.yaml`; a file passed on its own keeps the name you typed.

Every GraphQL file in the contracts folder is published as part of the participant's schema. A file of client queries or fragments in it is refused with `cannot post contract to broker: <file>: holds client operations; publish expects the GraphQL schema`, and the schema of an API the service calls, kept in it, would be published as the participant's own API: keep such files out of the contracts folder ([GraphQL: Resources](../graphql/resources.md#the-provider-publishes-its-schema)).

## Limits

One publish sends at most 8 MiB to the broker, the text of every file included; a larger one is refused before any file is checked, with `cannot post contract to broker: Request Entity Too Large`. [`validate`](validate.md) has the same limit, and refuses with `cannot validate contract on broker: Request Entity Too Large`.

## What publishing stores

Publishing validates the files and stores them; it compares nothing. A contract that removes a resource another participant consumes publishes without an error, because a published version is not in use yet: nothing depends on it until it is deployed. The breaks appear when you run [`can-i-deploy`](can-i-deploy.md) for that version against the environment you intend to deploy it to.

Publishing the same version again with different content fails with `cannot post contract to broker: contract version already exists with different content` ([Version](../concepts/how-the-broker-works.md#version)).

## Validation errors

A file that breaks the [contract format](../contracts/the-contract-file.md#file-rules) is rejected as a whole, with one line per violation:

```
$ bidirekt publish petstore_api.yaml --participant petstore_api --version 1.4.0
contract validation failed
  - petstore_api.yaml: invalid endpoint "/pets/{petId}" in provides, write "/pets/*" (dynamic path segments must use *)
```

The files are checked in two steps. First the format of each file ([File rules](../contracts/the-contract-file.md#file-rules)), and the shape of each Bidirekt contract file: its keys, its resources and its schema nodes. Only when every file passes come the conversion of an OpenAPI document ([REST: OpenAPI](../rest/openapi.md)) and the checks between names: a resource or a schema declared twice, a property given two types or two lists of enum values by two files of a consumer, and a schema name that no schema declares. While any file has a format or shape violation, the report lists only those violations; after they are fixed, the next run lists the others. A problem in an OpenAPI document is the whole answer of the second step, without the checks between names. A GraphQL schema is read with the rules of GraphQL after the YAML passes its shape check, and its first error is the whole answer, with its file, line and column, such as `cannot post contract to broker: ./api/query.graphqls:2:17: Undefined type Pet.`. If `petstore_api.yaml` above also named an undeclared schema, `200: Pett`, the second run would print:

```error title="publish error"
contract validation failed
  - petstore_api.yaml: unresolved schema "Pett" referenced by provides GET /pets/* 200
```

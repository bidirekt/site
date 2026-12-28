---
title: Demo
seoTitle: "Bidirekt demo: catch a breaking change with can-i-deploy"
description: "Run the petstore demo with one command: a provider drops a field, can-i-deploy blocks the deploy, and the fix passes. Needs only Docker."
---

The demo runs the petstore example on your machine. A provider, `petstore_api`, whose contract is an OpenAPI document ([REST: OpenAPI](../rest/openapi.md)), changes it in a way that breaks `petstore_web`, the consumer deployed in production. `can-i-deploy` catches the break, the contract is fixed, and the next version can be deployed. It needs Docker with Docker Compose and no account, because it starts its own broker and erases it at the end:

```
$ curl -sL bidirekt.com/demo | sh
```

The script checks for `docker` and `docker compose`, asks where to put the example (`./petstore-example` by default; without a terminal it takes the default), downloads https://github.com/bidirekt/petstore-example there, at the commit the script pins, and runs its `demo.sh`. A folder that already holds the example is replaced by that version. Any other folder that exists stops it with `<folder> exists and is not the petstore example; pick another folder.`, and nothing in it changes.

To run it without the question, for a coding agent or a CI runner, give the folder as an argument or in `BIDIREKT_DEMO_DIR`:

```
$ curl -sL bidirekt.com/demo | sh -s -- ./petstore-example
```

## The six steps

Each step starts with a title, `Step N of 6 — <what happens>`, and each command is typed before it runs. The example's `./bidirekt` runs the CLI in a container next to the broker, so every command it runs first prints `warning: the API key travels unencrypted to http://broker:8080`, because the demo broker answers over plain `http`.

1. **Start the broker**: removes what an earlier run left, starts Postgres and the broker with `docker compose up -d --wait`, and pulls the CLI image and the curl image `setup.sh` runs in. Then `setup.sh` creates an admin and an API key that can write, without a browser, and the demo exports the key as `BIDIREKT_API_KEY`, which every `./bidirekt` command sends.
2. **Set up what is in production**: creates the `production` environment and the participants `petstore_api` and `petstore_web`, publishes version `1.0.0` of each from `deployed/`, and records both as deployed to `production`.
3. **Publish the proposed change**: publishes `contracts/petstore_api.yaml` as `petstore_api` `2.0.0`. Its `Pet` schema no longer has `status`, neither in `properties` nor in `required`.
4. **Check it**: `can-i-deploy` says `2.0.0` cannot be deployed, because `petstore_web` reads `Pet.status`.
5. **Fix the contract**: adds `status` back to the `properties` and the `required` of `Pet`, publishes `3.0.0` and checks it again, and this time it can be deployed.
6. **Clean up**: `docker compose down -v` removes the containers and the data, and `contracts/petstore_api.yaml` goes back to the proposed change, so the demo can run again.

## The break

Step 4 checks `2.0.0` against what is deployed in production:

```
$ ./bidirekt can-i-deploy petstore_api --version 2.0.0 --environment production
warning: the API key travels unencrypted to http://broker:8080
petstore_api 2.0.0 cannot be deployed to production

petstore_web (1.0.0, deployed):
  Pet.status — petstore_api doesn't provide it, but petstore_web reads it
    → petstore_api: provide it
    → petstore_web: stop reading it, or handle its absence in the code and mark it optional there
      · GET /pets/* response 200 at "$.status" (petstore_web: Pet.status)


The proposed change breaks petstore_web, which is deployed in production.
```

The report names the counterpart it breaks, `petstore_web` with the version deployed in production, the property, the fix on each side, and where `petstore_web` reads it. [can-i-deploy](../ship/can-i-deploy.md#the-report) explains every line of it.

## The fix

Step 5 draws a vim session on the screen, without running vim, and types the two lines of `status` in `Pet`, one under `properties` and one under `required`:

```
$ vim contracts/petstore_api.yaml
 31 components:
 32   schemas:
 33     Pet:
 34       type: object
 35       properties:
 36         petId: { type: integer }
 37         name: { type: string }
 38         status: { type: string }
 39         weight: { type: number, format: float }
 40       required:
 41         - petId
 42         - name
 43         - status
 44         - weight
:wq
```

Then it publishes the fixed contract as `3.0.0` and checks it:

```
$ ./bidirekt publish contracts/petstore_api.yaml --participant petstore_api --version 3.0.0
warning: the API key travels unencrypted to http://broker:8080
petstore_api contract publish successful

$ ./bidirekt can-i-deploy petstore_api --version 3.0.0 --environment production
warning: the API key travels unencrypted to http://broker:8080
petstore_api 3.0.0 can be deployed to production
compared with: petstore_web
```

The demo ends with `docker compose down -v`.

## From a clone

The same demo runs from a clone of the example:

```
$ git clone https://github.com/bidirekt/petstore-example
$ cd petstore-example && ./demo.sh
```

## Next

To set up Bidirekt in your own project, run [Try on your project](try.md):

```
$ curl -sL bidirekt.com/try | sh
```

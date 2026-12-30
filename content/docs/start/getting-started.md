---
title: Getting started
seoTitle: "Getting started with Bidirekt: your first contract and break"
description: Write a provider and a consumer contract, publish them to the hosted broker, and see can-i-deploy stop a breaking change.
---

In this guide you write two small contract files by hand, publish them, and see Bidirekt stop a breaking change before it ships. It needs no coding agent and no SDK; those come later.

**You need:** the `bidirekt` CLI ([Install](install.md), one command) and an email address.

**You end up with:** an account on the hosted broker, two participants, `petstore_api`, a provider, and `petstore_web`, its consumer, and a `can-i-deploy` answer you can read.

To see the result first, run the [Demo](demo.md).

## 1. Create your account

The hosted broker is in beta and open to everyone. Sign up at https://app.bidirekt.com/signup: name your organization, confirm your email with the code you receive, and set a password.

To use a broker on your own machine instead, start it as in [Run the broker](run-the-broker.md#local), which also signs the CLI in, and go on from step 3. The example participants of this guide stay in your organization until you delete them: this guide deploys both to `production`, so [decommission](use-the-admin.md#decommission-a-participant) each one there first, then [delete](use-the-admin.md#delete-a-participant) it.

## 2. Sign the CLI in

Open https://app.bidirekt.com/profile/api-keys/new, create a `write` key and copy it ([API keys](use-the-admin.md#api-keys)). Then run `login`, answer `https://bidirekt.cloud` as the broker URL and paste the key:

```
$ bidirekt login
Profile [default]:
Broker URL: https://bidirekt.cloud
Create an API key in the Bidirekt admin (Profile → API keys) and paste it here.
API key:
Signed in to https://bidirekt.cloud as profile default
```

## 3. Create the environment and the two participants

```
$ bidirekt create-environment production
production environment created
$ bidirekt create-participant petstore_api
petstore_api participant created
$ bidirekt create-participant petstore_web
petstore_web participant created
```

An environment is where services run; a participant is one service ([How the broker works](../concepts/how-the-broker-works.md)).

## 4. Write the provider's contract

`petstore_api/contracts/api.yaml`: the API serves one pet by id and says what a pet has.

```yaml
contract: bidirekt
provides:
  rest:
    /pets/*:
      get:
        responses:
          200: Pet

schemas:
  Pet:
    type: object
    properties:
      petId:
        type: integer
      name:
        type: string
      status:
        type: string
```

## 5. Write the consumer's contract

`petstore_web/contracts/web.yaml`: the web app calls that endpoint and reads only `name` and `status`. It names the provider under `consumes`.

```yaml
contract: bidirekt
consumes:
  petstore_api:
    rest:
      /pets/*:
        get:
          responses:
            200: Pet

schemas:
  Pet:
    type: object
    properties:
      name:
        type: string
      status:
        type: string
```

## 6. Publish both and record what is in production

Run each `publish` in the folder that holds that service's `contracts/`:

```
$ cd petstore_api
$ bidirekt publish contracts/ --participant petstore_api --version 1.0.0
petstore_api contract publish successful
$ cd ../petstore_web
$ bidirekt publish contracts/ --participant petstore_web --version 1.0.0
petstore_web contract publish successful
$ bidirekt record-deployment petstore_api --version 1.0.0 --environment production
petstore_api deployment recorded to production
$ bidirekt record-deployment petstore_web --version 1.0.0 --environment production
petstore_web deployment recorded to production
```

## 7. Break it on purpose

The API team removes `status` from `Pet` in `petstore_api/contracts/api.yaml`. Publish it as `2.0.0` and ask whether it can go to production:

```
$ cd ../petstore_api
$ bidirekt publish contracts/ --participant petstore_api --version 2.0.0
petstore_api contract publish successful
$ bidirekt can-i-deploy petstore_api --version 2.0.0 --environment production
petstore_api 2.0.0 cannot be deployed to production

petstore_web (1.0.0, deployed):
  Pet.status — petstore_api doesn't provide it, but petstore_web reads it
    → petstore_api: provide it
    → petstore_web: stop reading it, or handle its absence in the code and mark it optional there
      · GET /pets/* response 200 at "$.status" (petstore_web: Pet.status)
```

The report names the counterpart (`petstore_web`, version `1.0.0`, deployed), the property (`Pet.status`) and what each side can do. The command exits `1`, so a pipeline stops here ([The report](../ship/can-i-deploy.md#the-report)).

## 8. Fix it

Put `status` back in `api.yaml`, publish `3.0.0` and ask again:

```
$ bidirekt publish contracts/ --participant petstore_api --version 3.0.0
petstore_api contract publish successful
$ bidirekt can-i-deploy petstore_api --version 3.0.0 --environment production
petstore_api 3.0.0 can be deployed to production
compared with: petstore_web
```

## Where next

- Gate your pipeline: [Use in CI](../ship/ci.md).
- Check files before committing: [validate](../ship/validate.md).
- Let your coding agent or an SDK write the contracts: [Try on your project](try.md), [TypeScript SDK](../contracts/typescript-sdk.md).
- Learn the file format: [The contract file](../contracts/the-contract-file.md).

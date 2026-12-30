---
title: Use in CI
seoTitle: "Bidirekt in CI/CD: gate deploys with can-i-deploy"
description: Run publish, can-i-deploy and record-deployment in a pipeline, so a version that breaks a deployed service never reaches production.
---

A pipeline runs four steps per service, in this order: [`publish`](publish.md), [`can-i-deploy`](can-i-deploy.md), your deploy, and [`record-deployment`](record-deployment.md). `can-i-deploy` exits `1` when the answer is no, so the job stops before the deploy; `record-deployment` compares nothing, so a break never stops it.

## The workflow

A pipeline has no terminal to run `login`, so set `BIDIREKT_BROKER_URL` and `BIDIREKT_API_KEY` in the job, with a `write` key kept as a secret ([Broker address](../reference/cli.md#broker-address), [API keys](../start/use-the-admin.md#api-keys)). Use the commit SHA as the version: it is unique, and it says what is deployed ([Version](../concepts/how-the-broker-works.md#version)).

On GitHub Actions:

```yaml
name: deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      BIDIREKT_BROKER_URL: https://bidirekt.cloud
      BIDIREKT_API_KEY: ${{ secrets.BIDIREKT_API_KEY }}
    steps:
      - uses: actions/checkout@v4
      - run: curl -sSfL https://raw.githubusercontent.com/bidirekt/cli/v{{CLI_VERSION}}/install.sh | sudo sh -s -- -b /usr/local/bin v{{CLI_VERSION}}
      - run: bidirekt publish --participant petstore_api --version ${{ github.sha }}
      - run: bidirekt can-i-deploy petstore_api --version ${{ github.sha }} --environment production
      - run: ./deploy.sh
      - run: bidirekt record-deployment petstore_api --version ${{ github.sha }} --environment production
```

`publish` with no argument reads the `contracts/` folder of the checkout ([Arguments](publish.md#arguments)). Pin the CLI version in the install step, so the pipeline changes only when you change it ([Install](../start/install.md)). Any other CI runs the same commands with the same two variables.

## When can-i-deploy says no

The step fails with the report on stdout, and the deploy and `record-deployment` never run:

```
$ bidirekt can-i-deploy petstore_api --version 2.0.0 --environment production
petstore_api 2.0.0 cannot be deployed to production

petstore_web (1.0.0, deployed):
  Pet.status — petstore_api doesn't provide it, but petstore_web reads it
    → petstore_api: provide it
    → petstore_web: stop reading it, or handle its absence in the code and mark it optional there
      · GET /pets/* response 200 at "$.status" (petstore_web: Pet.status)
```

Each break lists what each side can do ([The report](can-i-deploy.md#the-report)). Either fix your side and push again, or change the other side first: once its new version is deployed and recorded, run your pipeline again and the check compares with that version. [One change, end to end](../concepts/how-the-broker-works.md#one-change-end-to-end) shows a consumer that waits in CI until its provider ships.

## Several environments

Ask before each environment, and record after each deploy. A pipeline that goes through `staging` before `production` runs, for the same version:

```
$ bidirekt publish --participant petstore_api --version <sha>
$ bidirekt can-i-deploy petstore_api --version <sha> --environment staging
$ ./deploy.sh staging
$ bidirekt record-deployment petstore_api --version <sha> --environment staging
$ bidirekt can-i-deploy petstore_api --version <sha> --environment production
$ ./deploy.sh production
$ bidirekt record-deployment petstore_api --version <sha> --environment production
```

Publish once: the version is the same in every environment. Each environment answers on its own, because each `can-i-deploy` compares with the versions deployed in that environment ([Counterpart](../concepts/how-the-broker-works.md#counterpart)). Both environments must exist before the first check ([create-environment](../reference/cli.md#create-environment)).

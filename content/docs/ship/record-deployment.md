---
title: record-deployment
seoTitle: "bidirekt record-deployment: record a deploy or a rollback"
description: Tell the broker a version is now deployed to an environment, rollbacks included. It never blocks.
---

```
$ bidirekt record-deployment petstore_web --version 2.3.0 --environment production
petstore_web deployment recorded to production
```

## Arguments

- `participant`: the participant you deployed. It must exist, or the command fails with `cannot post deployment to broker: participant not found`.
- `--version`: the version you deployed. It must be published, or the command fails with `cannot post deployment to broker: version not found`.
- `--environment`: where you deployed it. It must exist, or the command fails with `cannot post deployment to broker: environment not found`.

## Deployments and rollbacks

Run it after a deployment succeeds, a rollback included. It never checks compatibility and never blocks ([Deployment](../concepts/how-the-broker-works.md#deployment)). The line names a rollback when the version was deployed in the environment before and is not the current one there:

```
$ bidirekt record-deployment petstore_web --version 2.2.0 --environment production
petstore_web rolled back to 2.2.0 in production
```

Any other version prints `petstore_web deployment recorded to production`, as above.

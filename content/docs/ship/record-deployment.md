---
title: record-deployment
seoTitle: "bidirekt record-deployment: record a deploy or a rollback"
description: Tell the broker a version is now deployed to an environment, rollbacks included. It never checks compatibility.
---

```
$ bidirekt record-deployment petstore_web --version 2.3.0 --environment production
petstore_web deployment recorded to production
```

## Arguments

- `participant`: the participant you deployed. It must exist, or the command fails with `cannot post deployment to broker: participant not found`.
- `--version`: the version you deployed. It must be published, or the command fails with `cannot post deployment to broker: version not found`.
- `--environment`: where you deployed it. It must exist, or the command fails with `cannot post deployment to broker: environment not found`.

A [decommissioned](../start/use-the-admin.md#decommission-a-participant) participant is refused, and nothing is recorded:

- `cannot post deployment to broker: petstore_web is decommissioned in production`: it was decommissioned in this environment.
- `cannot post deployment to broker: petstore_web is decommissioned`: it was decommissioned in every environment where it ran, so it is refused in any environment.

When the service is back, the admin reactivates it first.

## Deployments and rollbacks

Run it after a deployment succeeds, a rollback included. It never checks compatibility, so a break never blocks it ([Deployment](../concepts/how-the-broker-works.md#deployment)). The line names a rollback when the version was deployed in the environment before and is not the current one there. What ran before the participant was decommissioned there does not count:

```
$ bidirekt record-deployment petstore_web --version 2.2.0 --environment production
petstore_web rolled back to 2.2.0 in production
```

Any other version prints `petstore_web deployment recorded to production`, as above.

---
title: Use the admin
seoTitle: "Bidirekt broker admin: API keys, permissions and users"
description: "The broker's web admin: API keys for the CLI and CI, permissions, the pages it shows, decommissioning, renaming and deleting, and managing users."
---

On the hosted broker, the admin is at https://app.bidirekt.com, and whoever signs up is the admin of the organization. Your own broker serves its admin at its `BIDIREKT_PUBLIC_URL`, such as http://localhost:8080 for the [local broker](run-the-broker.md#local). There, the first access creates the admin, as in [Admin and users](run-the-broker.md#admin-and-users); everyone else signs in with the invite the admin sends them. A session ends after 8 hours without use, or 7 days after sign-in.

The CLI and the admin are two ways into the same broker. Publishing, can-i-deploy and recording deployments run from the CLI, in your pipeline; the admin shows what they stored, creates the API keys the CLI signs in with, manages users, creates participants and environments, and [decommissions, renames and deletes](#decommission-rename-and-delete) them. The screenshots on this page come from the [petstore example](demo.md).

## API keys

The CLI and CI sign in to the broker with an API key. Every user, the admin included, creates their own on the Profile page (`/profile`), with **New API key**:

![Create an API key: Profile, New API key, name, permission and expiry, then copy the key](/media/admin/create-api-key.mp4)

- **Name**: where the key runs, such as `laptop` or `payments CI`, up to 100 characters.
- **Permission**: `read` or `write`, as in [Permissions](#permissions). A key never does more than its user: a `read` user only gets `read`. The admin's keys are `read` or `write` too, since what only the admin does is done signed in, on the pages.
- **Expires**: in 30, 90 or 365 days, or never. 90 days is chosen at first.

The broker shows the key once, right after it is created: copy it then, and paste it into [`bidirekt login`](../reference/cli.md#login) or into the CI secret for `BIDIREKT_API_KEY`. Every key starts with `bdk_`. The broker keeps only a hash of it, so a lost key can't be shown again: revoke it and create another.

![The Profile page, with the password form and the list of API keys](/media/admin/profile.png)

The Profile page lists your keys with their name, the start of the key (`bdk_` and 8 more characters), the permission, when each was created, last used and expires. **Revoke** stops a key at once; the CLI then gets `not signed in to <broker> — run "bidirekt login" or set BIDIREKT_BROKER_URL and BIDIREKT_API_KEY`. An expired key stops working at that moment and shows as `expired` until the broker deletes it on its next start. When the admin lowers a user's permission, the user's keys act with the lower one, and the list shows it next to the key's own, such as `write · acts as read`.

The admin sees the keys of every other user on the Users page, with **API keys** on each user's row: the same list, and **Revoke** on each key. The admin's own keys appear only on the admin's Profile.

**Deactivate** revokes every key of the user, and **Reactivate** does not bring them back: the user creates new ones. Changing your password on the Profile page, or setting a new one from a reset link, does not revoke your keys.

## Permissions

Every user and every API key has a permission:

- `read` sees every page of the admin, lists participants and environments, validates contracts and asks can-i-deploy.
- `write` adds publishing contracts, recording deployments, creating participants and environments, and reordering environments.
- `admin` belongs to the admin only: everything `write` does, plus managing users, decommissioning participants, and renaming and deleting participants and environments.

## Pages

Signed in, the admin's pages show everything the broker stores. Every user, `read` included, sees every page below; the forms that change something appear only to `write` and `admin` users, and the ones that decommission, rename or delete only to the admin.

The menu is Overview, Compatibility, Participants, Environments, Activity, Users (admin only) and Profile. Pages that list many rows show 25 per page, with numbered pages.

### Overview

![The Overview: one newest version can't move on, the environments in order, the 14-day charts and the cards](/media/admin/overview.png)

The Overview (`/`) headline says how many participants have a newest version that can't move on, or that every newest version can move on. Below it, the environments in their order, each with how many participants run there, and between two environments how many newest versions are blocked from entering the next one and how many can deploy to it. Two charts cover the last 14 days, the can-i-deploy answers (yes and no) and the deployments per day, each with a **View as table** toggle. Two cards show the number of participants and how many running participants a blocked newest version would break. An empty broker shows the steps to start: create an API key on your Profile and run `bidirekt login`, then `create-participant`, `create-environment`, `publish`, `can-i-deploy`, deploy and `record-deployment`. When the last participant or the last environment was deleted, it shows these steps again, with a link to the history in Activity.

### Activity

Activity (`/activity`) lists everything that happened, newest first, grouped by day: publications, deployments, can-i-deploy answers, decommissions, reactivations, renames and deletions. It filters by type, by environment and by participant name. The types are Everything, Publications, Deployments, Checks, Blocked only and Changes, which are the decommissions, reactivations, renames and deletions. A rename is found by the old and by the new name, and what a deleted participant did by the name it had.

Here and on every other page, a publication, a check or a deployment shows the names the participant and the environment had when it happened. The name links to the page of the same participant or environment, even after a rename, and is plain text once it was deleted.

### Publication

A publication (`/publications/<id>`, from **Published** in Activity) shows the participant's name on that day, the version, when it was published, and the contract files exactly as they were published. It opens even after the participant was deleted, and then says so. In the history, a version of a deleted participant links to its publication.

### Compatibility

![Compatibility: petstore_api 2.0.0 blocked in dev, opened to show it was checked against petstore_web](/media/admin/compatibility.png)

On your own broker, Compatibility (`/compatibility`) shows every participant as a row and every environment as a column. Each cell says where the participant's newest version stands in that environment, with the version running there: **Deployed** (the newest version runs there), **Can deploy** (its last can-i-deploy there said yes, but it is not deployed yet), **Blocked** (its last can-i-deploy there said no, and which participants it breaks), **Not checked yet** (no can-i-deploy there yet) or **Decommissioned** ([the admin said it was turned off there](#decommission-a-participant)). The tabs are Needs attention, the default, with the participants that have a Blocked or Can deploy cell, then Blocked, Can deploy and All. An environment filter and a name filter narrow the list. Opening a row lists the participants its newest version was checked against, with each one's result per environment.

On the hosted broker, Compatibility has the same states and tabs, for one environment at a time, in three columns:

- **Can it be deployed to production?**, with the name of the chosen environment: every participant and the state of its newest version there. One that is **Deployed** and whose last can-i-deploy said no also says how many participants it is incompatible with.
- **Compatible with whom?**: the participants the chosen one was compared with, and the result of each.
- **Why?**: the two versions compared, what breaks between them, and a link to the whole [check](#check).

The link of the page keeps the participant and the comparison you chose, so you can share it.

### Check

![A check: petstore_api 2.0.0 cannot be deployed to dev, because petstore_web reads Pet.status, with the fix for each side](/media/admin/check.png)

A check (`/checks/<id>`) is one [can-i-deploy report](../ship/can-i-deploy.md#the-report), with the same lines the CLI prints: the answer, the breaks grouped by field, and each fix, side by side when both participants have one, the participant being deployed marked. A yes lists what it was compared with, or that nothing was deployed in the environment. A graph counterpart links to its graph page.

### Participants

![The participant petstore_web: deployed in dev, can deploy to staging, not checked yet in production, and the participants it calls](/media/admin/participant.png)

Participants (`/participants`) lists every participant, with how many participants it calls, how many call it and when its newest version was published. A tab lists those that never published, and a filter finds one by name. A participant decommissioned in every environment where it ran is marked **Decommissioned** here and at the top of its pages. Each participant has four tabs:

- **Overview**: whether its newest version can go to each environment, with the same states as Compatibility, then the participants it calls (its providers) and the participants that call it (its consumers). A GraphQL subgraph deployed in an environment has a link to its graph on that environment's row, as `graph petstore_graph`.
- **Versions**: every published version, the newest marked, with the environments where each one runs now.
- **Deployments**: every deployment, for all environments or one, with a note when it was a rollback.
- **Checks**: every can-i-deploy answer, or only the blocked ones, each linking to its check page.

A version (`/participants/<name>/versions/<version>`) shows where it stands in each environment (**Deployed**, **Can deploy**, **Blocked**, **Not deployed** when it ran there before, **Not checked yet** or **Decommissioned**), and the contract files exactly as they were published.

A graph (`/graphs/<name>`) shows a GraphQL graph, with the subgraphs deployed in each environment and whether they compose, with every composition error ([The graph page](../graphql/graphs.md#the-graph-page)).

### Environments

![The environment staging: its header and the participants running there now](/media/admin/environment.png)

Environments (`/environments`) lists every environment in its configured order, the order a version goes through them, with how many participants run there and its last deployment. Compatibility and the Overview follow this order. A `write` user moves an environment with ↑ and ↓. Each environment has a header with how many participants run there, its last deployment and how many newest versions are blocked from coming in, linking to Compatibility. It has three tabs:

- **Running now**: each participant running there, with its version and when it was deployed.
- **Deployments**: every deployment to it, with a note when it was a rollback.
- **Checks**: every can-i-deploy answer about it, or only the blocked ones, each linking to its check page.

### Create and change

A `write` user also creates participants and environments, from these pages, and reorders environments:

- **Create participant** and **Create environment** work as [`create-participant`](../reference/cli.md#create-participant) and [`create-environment`](../reference/cli.md#create-environment) do, except that a name already in use is an error: `participant already exists` or `environment already exists`. **Comes after** places a new environment as [`--after`](../reference/cli.md#create-environment) does. A participant can't take the name of a GraphQL graph either ([create-participant](../reference/cli.md#create-participant)).

### Decommission, rename and delete

Only the admin decommissions, renames and deletes, signed in to the pages. The CLI has no command for it, and every API key is refused, the admin's own included. Each action asks for a confirmation first.

| | When it is possible |
|---|---|
| Decommission a participant in an environment | It was deployed there |
| Rename a participant | It never published |
| Delete a participant | It never published, or it runs nowhere and no active participant consumes it |
| Rename or delete an environment | Nothing runs there |

None of them changes the history: publications, checks and deployments stay, with the names of the day they happened.

#### Decommission a participant

Decommission a participant in an environment when the service was turned off there. The broker turns nothing off: your team does that first, then the admin tells the broker, which stops counting the participant as running there. **Decommission** is on the environment's row in the participant's Overview, and on the participant's row in the environment's **Running now**.

The confirmation page lists who breaks: the participants running there that depend on it, and the graphs that would stop composing. It never refuses because of them. After it:

- The participant no longer runs in that environment. A participant that calls it gets no from can-i-deploy there, because it is not deployed, and the providers it called are no longer protected there from changes that break it.
- `can-i-deploy` and `record-deployment` of the participant to that environment are refused with `petstore_web is decommissioned in staging`. The other environments work as before, and it can still publish.
- Once it is decommissioned in every environment where it ran, `publish`, `can-i-deploy` and `record-deployment` are refused with `petstore_web is decommissioned`, in any environment, a new one included. Its pages and the participants list then show it as **Decommissioned**.
- The states shown for the other participants stay as they are until their next can-i-deploy: one blocked by it still shows **Blocked**, and one that depends on it can still show **Can deploy**.

**Reactivate**, on the same row of the participant's Overview, undoes it: the broker accepts the participant in that environment again, and publishing too if it was refused. The participant runs there again only with its next deployment. When the environment was deleted, the Overview still lists it, with **Reactivate**.

#### Rename a participant

**Rename** is at the top of the pages of a participant that never published. The new name follows the rules of [`create-participant`](../reference/cli.md#create-participant). A pipeline that uses the old name gets `participant not found` until it is updated, and a consumer that already names the participant in its contract must change to the new name.

A participant that published can't be renamed, because its consumers name it in their contracts. To change its name:

1. Create a participant with the new name, publish its contract, check it with can-i-deploy, deploy it and record the deployment.
2. Move the consumers: each one names the new participant under `consumes` and goes through the same steps.
3. Decommission the old participant in every environment where it runs, then delete it.

#### Delete a participant

**Delete participant** is at the top of the participant's pages. One that never published can always be deleted. One that published can be deleted when both are true:

- **It runs nowhere.** While it runs somewhere, the page lists those environments, each with **Decommission**. A participant that was never deployed runs nowhere.
- **No active participant consumes it**, in a version running in any environment or in its newest published version. A participant decommissioned in every environment where it ran is not active, so it never counts.

A GraphQL subgraph is also consumed through the [graph](../graphql/graphs.md) its newest version declares. A participant that calls the graph depends on the subgraph when it uses something that only this subgraph gives. When no other subgraph is left in the graph, or the others do not compose without it, every active participant that calls the graph depends on it, and the page says which of the two it is.

While it can't be deleted, the page lists the participants that depend on it, each with the environments where that version runs or `newest published`. When two participants that never ran name each other, publish one of them without that `consumes`, then delete the other.

Otherwise the page asks you to type the name to confirm:

- **What goes**: the participant. Its name is free again, and so is a graph name that only it declared. A participant created later with the same name starts with no history.
- **What stays**: its versions with their contract files, its deployments and its checks, in the history, and the checks of the other participants. They show the deleted name, without a link to it. A participant whose last can-i-deploy was blocked by the deleted one stays **Blocked** until its next can-i-deploy.

Deleting can't be undone.

#### Rename or delete an environment

**Rename** and **Delete environment** are at the top of the environment's pages. While participants run there, both pages list them with their versions, each with **Decommission**: decommission them there first.

- **Rename** keeps the environment's place in the order. Its old deployments and checks keep the old name, and new ones get the new name.
- **Delete environment** asks you to type the name to confirm, and can't be undone. The environment leaves every list, `list-environments` included, the others keep their order, and its name is free again. Its deployments and checks stay in the history. Deleting an environment reactivates nobody.

After either one, a pipeline that still passes the old name gets `environment not found`.

## Users

![The Users page: the admin and an invited write user, with Edit, API keys, New invite link and Deactivate](/media/admin/users.png)

The admin is the only one who manages users, on the Users page (`/users`):

- **Invite a user** with an email and a [permission](#permissions), `read` or `write`. The broker shows an invite link once: send it to them. It works once, for 24 hours.
- The user opens the link, sets a password of 8 to 128 characters, and signs in with their email.
- **Edit** changes a user's email or permission. **Deactivate** ends their sessions at once, revokes their API keys and stops their link; **Reactivate** lets them in again, with no API keys. Users are never deleted.
- **New reset link** gives an active user a link to set a new password, **New invite link** gives an invited user a new invite. Each new link stops the previous one.
- **API keys** lists the user's keys, as in [API keys](#api-keys).

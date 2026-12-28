---
title: Try on your project
seoTitle: Set up Bidirekt in your project with one command
description: What bidirekt.com/try installs (the CLI and the agent skill) and the seven steps it prints to start on the hosted broker.
---

Run it in the root of the project you want to set up:

```
$ curl -sL bidirekt.com/try | sh
```

It asks once, `Set up Bidirekt in <folder>? [Y/n]`, and `n` stops it before anything is written. Without a terminal it does not ask and goes on.

## What it installs

- `~/.local/bin/bidirekt`: the CLI, version `{{CLI_VERSION}}`, installed with the script in [Install](install.md). When that version is already installed, it is skipped. When `~/.local/bin` is not on your `PATH`, it prints the line to add to your shell profile.
- The [agent skill](install.md#agent-skill), with `npx skills add bidirekt/skills -a claude-code codex -y`: `.agents/skills/bidirekt/SKILL.md`, `.claude/skills/bidirekt` (a link to it) and `skills-lock.json`. Without Node.js, it prints `Install the agent skill with: npx skills add bidirekt/skills -a claude-code codex (needs Node.js)` and goes on.

It installs no broker: the steps use the hosted one, in beta. To keep the broker on your machine or your servers instead, start it as in [Run the broker](run-the-broker.md), sign the CLI in to it, and go on from step 3.

## The seven steps

It ends with `Bidirekt is set up. Next:` and the steps below, the same for every project. `<service>` is the participant's name, `<version>` the version you build, and `contracts/` the folder that holds the contract files ([The contracts folder](../ship/publish.md#the-contracts-folder)).

1. **Create your account** on the hosted broker, at https://app.bidirekt.com/signup: name your organization, confirm your email with the code you receive, and set a password.

2. **Create an API key and sign the CLI in**, as in [login](../reference/cli.md#login). Open https://app.bidirekt.com/profile/api-keys/new, create a `write` key and copy it. Then run `login`, answer `https://bidirekt.cloud` as the broker URL and paste the key:

   ```
   $ bidirekt login
   ```

3. **Create the environment and one participant per service**, with [create-environment](../reference/cli.md#create-environment) and [create-participant](../reference/cli.md#create-participant):

   ```
   $ bidirekt create-environment production
   $ bidirekt create-participant <service>
   ```

4. **Ask your coding agent** to write the contract files from the code, with the [agent skill](install.md#agent-skill):

   ```
   Use the bidirekt skill to write the contract for this service.
   ```

5. **Publish the contract**, as in [publish](../ship/publish.md):

   ```
   $ bidirekt publish contracts/ --participant <service> --version <version>
   ```

6. **Check before you deploy**, as in [can-i-deploy](../ship/can-i-deploy.md):

   ```
   $ bidirekt can-i-deploy <service> --version <version> --environment production
   ```

7. **After the deploy, record it**, as in [record-deployment](../ship/record-deployment.md):

   ```
   $ bidirekt record-deployment <service> --version <version> --environment production
   ```

Every command is in the [CLI reference](../reference/cli.md). To see the whole flow on an example first, run the [Demo](demo.md).

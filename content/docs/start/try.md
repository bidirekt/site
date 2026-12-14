---
title: Try on your project
seoTitle: Set up Bidirekt in your project with one command
description: What bidirekt.com/try installs (broker compose file, CLI, agent skill) and the seven steps it prints to start.
---

Run it in the root of the project you want to set up:

```
$ curl -sL bidirekt.com/try | sh
```

It asks once, `Set up Bidirekt in <folder>? [Y/n]`, and `n` stops it before anything is written. Without a terminal it does not ask and goes on.

## What it installs

- `bidirekt/compose.yaml` in the project: the broker's `docker-compose.yaml` from https://github.com/bidirekt/bidirekt, the same file [Run the broker](run-the-broker.md#local) shows, saved under this name. A `bidirekt/compose.yaml` that already exists is kept, with `Kept the existing bidirekt/compose.yaml.`
- `~/.local/bin/bidirekt`: the CLI, version `{{CLI_VERSION}}`, installed with the script in [Install](install.md). When that version is already installed, it is skipped. When `~/.local/bin` is not on your `PATH`, it prints the line to add to your shell profile.
- The [agent skill](install.md#agent-skill), with `npx skills add bidirekt/skills -a claude-code codex -y`: `.agents/skills/bidirekt/SKILL.md`, `.claude/skills/bidirekt` (a link to it) and `skills-lock.json`. Without Node.js, it prints `Install the agent skill with: npx skills add bidirekt/skills -a claude-code codex (needs Node.js)` and goes on.

The broker runs with Docker. Without it, the CLI and the skill are still installed, and the script prints `The broker runs with Docker: https://docs.docker.com/get-docker/`.

## The seven steps

It ends with `Bidirekt is set up. Next:` and the steps below, the same for every project. `<service>` is the participant's name, `<version>` the version you build, and `contracts/` the folder that holds the contract files ([The contracts folder](../ship/publish.md#the-contracts-folder)).

1. **Start the broker and create the admin**, on `localhost:8080`, as in [Run the broker](run-the-broker.md#local):

   ```
   $ docker compose -f bidirekt/compose.yaml up -d
   ```

   Then open http://localhost:8080: the first access opens the setup, where you create the admin with an email and a password.

2. **Create an API key and sign the CLI in** with its own profile, `local`, as in [Run the broker](run-the-broker.md#local) and [login](../reference/cli.md#login). Open http://localhost:8080/profile/api-keys/new, create a `write` key and copy it, then paste it when `login` asks:

   ```
   $ bidirekt login --profile local
   $ export BIDIREKT_PROFILE=local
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

---
title: CLI reference
seoTitle: "Bidirekt CLI reference: commands, flags, exit codes"
description: The bidirekt help output, broker address and API key resolution, config file, exit codes and every command.
---

`bidirekt` is the command-line client of the broker. [Overview](#overview) has the help output, [Broker address](#broker-address) and [Config file](#config-file) how the CLI finds its broker and its API key, [When the broker refuses](#when-the-broker-refuses) the errors the broker answers with, [Exit codes and output](#exit-codes-and-output) the exit codes and output streams, and [Commands](#commands) lists every command, in the order a pipeline uses them.

Every command that talks to the broker needs to know which broker, and an API key to sign in to it: there is no default. Save both once with [`login`](#login), or set `BIDIREKT_BROKER_URL` and `BIDIREKT_API_KEY`; see [Broker address](#broker-address) for the order that wins.

## Overview

```
$ bidirekt --help
CLI for Bidirekt

Usage:
  bidirekt [command]

Available Commands:
  can-i-deploy       Check whether a participant version can be deployed to an environment
  completion         Generate the autocompletion script for the specified shell
  create-environment Create a new environment on the broker
  create-participant Create a new participant on the broker
  help               Help about any command
  list-environments  List the environments on the broker
  list-participants  List the participants on the broker
  login              Sign in to a broker with an API key and save both in a profile
  logout             Remove the API key from a profile in the config file
  publish            Publish contract files to the broker, from the contracts/ folder when none is given
  record-deployment  Record a deployment of a participant version to an environment
  validate           Validate contract files, and compare them with an environment, without publishing them
  version            Print the bidirekt version

Flags:
  -h, --help             help for bidirekt
      --profile string   Profile in the config file (falls back to BIDIREKT_PROFILE, then "default")
  -v, --version          version for bidirekt

Use "bidirekt [command] --help" for more information about a command.
```

## Broker address

The broker URL and the API key always come together, from one place. When the environment variables `BIDIREKT_BROKER_URL` and `BIDIREKT_API_KEY` are both set, they win, and the config file is not read. Otherwise the command uses the URL and the key saved in the active profile by [`login`](#login). The active profile is `--profile`, then `BIDIREKT_PROFILE`, then `default`. `--profile` goes before or after the command, and the variables suit a pipeline:

```
$ bidirekt record-deployment petstore_api --version 1.4.0 --environment production --profile acme
$ BIDIREKT_BROKER_URL=https://broker.example.com BIDIREKT_API_KEY=<key> bidirekt can-i-deploy petstore_api --version 1.4.0 --environment production
```

Set both variables or neither. Only one of them fails without calling anything, even when a profile has a URL and a key:

```error title="CLI error"
set both BIDIREKT_BROKER_URL and BIDIREKT_API_KEY, or neither
```

When the broker can't be reached (connection refused, unknown host, timeout), the error names the broker and where its URL came from, so a wrong URL is easy to spot; a password in the URL shows as `xxxxx`:

```error title="CLI error"
cannot reach the broker at https://broker.example.com (profile: default): dial tcp: lookup broker.example.com: no such host
cannot reach the broker at http://localhost:8080 (from BIDIREKT_BROKER_URL): dial tcp [::1]:8080: connect: connection refused
```

With an `http://` URL on any host other than `localhost` and `127.0.0.1`, a line on stderr warns that the key is sent without TLS, and the command goes on:

```
warning: the API key travels unencrypted to http://broker.example.com
```

When neither has a URL, the command fails without calling anything, in a terminal or in a pipeline alike; it never asks. Run `login` once, then run the command again:

```error title="CLI error"
no broker configured — run "bidirekt login" or set BIDIREKT_BROKER_URL and BIDIREKT_API_KEY
```

When the config file has other profiles, a second line names them and how to pick one:

```error title="CLI error"
the config file has the profile local — pass --profile local or set BIDIREKT_PROFILE=local
the config file has the profiles acme, local — pass --profile <name> or set BIDIREKT_PROFILE=<name>
```

The first form is printed for one other profile, the second for several. A profile named with `--profile` or `BIDIREKT_PROFILE` that is not in the config file fails the same way with `profile "acme" not found in <path>`. An invalid URL fails wherever it comes from, naming the source: `invalid broker URL "broker.example.com" (from BIDIREKT_BROKER_URL) — use http:// or https:// followed by a host`. An API key always starts with `bdk_`; any other value fails before calling anything, naming where it came from: `the API key from BIDIREKT_API_KEY doesn't start with bdk_` or `the API key in profile acme doesn't start with bdk_`.

## Config file

Profiles live in `~/.config/bidirekt/config.json` (`$XDG_CONFIG_HOME/bidirekt/config.json` when `XDG_CONFIG_HOME` is set), or in the file `BIDIREKT_CONFIG_FILE` names. `login` creates it, and `login` and `logout` rewrite it readable only by you:

```json
{
  "profiles": {
    "default": { "brokerUrl": "https://broker.example.com", "apiKey": "bdk_…" },
    "acme": { "brokerUrl": "https://broker.acme.example", "apiKey": "bdk_…" },
    "globex": { "brokerUrl": "https://broker.globex.example", "apiKey": "bdk_…" }
  }
}
```

A `.env` file in the current directory is not read. A request that gets no answer is cancelled after 30 seconds.

## When the broker refuses

A key the broker does not accept, because it was revoked, expired or its user was deactivated, or a profile with a URL but no key, as `logout` leaves it, gets:

```error title="CLI error"
not signed in to https://broker.example.com — run "bidirekt login" or set BIDIREKT_BROKER_URL and BIDIREKT_API_KEY
```

A key without the permission the command needs, such as a `read` key running `publish`, gets:

```error title="CLI error"
the API key can't do this — check its permission in the Bidirekt admin (Profile)
```

A `--version` with whitespace or a control character anywhere, such as `1.0 beta`, is refused by `publish`, `can-i-deploy` and `record-deployment`, each after its own prefix:

```error title="CLI error"
cannot post contract to broker: version "1.0 beta" has whitespace or a control character
```

`can-i-deploy` prints it after `cannot query can-i-deploy from broker:`, and `record-deployment` after `cannot post deployment to broker:`. A version with build metadata, such as `1.0.0+build.5`, is accepted ([Version](../concepts/how-the-broker-works.md#version)).

A participant that the admin [decommissioned](../start/use-the-admin.md#decommission-a-participant) in an environment is refused there by `can-i-deploy` and `record-deployment`. One decommissioned in every environment where it ran is refused everywhere, by `publish` too:

```error title="CLI error"
cannot query can-i-deploy from broker: petstore_web is decommissioned in staging
cannot post deployment to broker: petstore_web is decommissioned in staging
cannot post contract to broker: petstore_web is decommissioned
```

A broker that no longer works with this version of the CLI answers before doing anything, with the versions in its message. Install the version it names, or a newer one:

```error title="CLI error"
bidirekt <version> doesn't work with this broker (<broker version>); upgrade bidirekt to <minimum version> or later
```

A broker older than 0.14.0 doesn't send the text the CLI prints for a report or for the errors of a contract file. Where one of them would be printed, the command stops with exit code `1`. [Upgrade the broker](../start/run-the-broker.md#upgrade):

```error title="CLI error"
this bidirekt needs a broker that sends the report text (0.14.0 or later); upgrade the broker
```

## Exit codes and output

The CLI exits `0` on success, help and version; `1` for everything else, including a refused publish and a `can-i-deploy` answer of no.

Success lines go to stdout and failures to stderr, except the `can-i-deploy` and `validate` reports, which always go to stdout. In a terminal, success is green and failures are red; `NO_COLOR` turns color off and `CLICOLOR_FORCE=1` keeps it on when the output is piped.

## Commands

- [`login`](#login) — sign in to a broker with an API key and save both in a profile.
- [`create-participant`](#create-participant) — create a new participant on the broker.
- [`create-environment`](#create-environment) — create a new environment on the broker.
- [`validate`](../ship/validate.md) — validate contract files, from the `contracts/` folder when none is given, and compare them with an environment, without publishing them. Its report says `local contract` in place of a version, and `petstore_api (local candidate)` for the subgraph under check in a graph.
- [`publish`](../ship/publish.md) — publish contract files to the broker, from the `contracts/` folder when none is given.
- [`can-i-deploy`](../ship/can-i-deploy.md) — check whether a participant version can be deployed to an environment.
- [`record-deployment`](../ship/record-deployment.md) — record a deployment of a participant version to an environment.
- [`list-participants`](#list-participants) — list the participants on the broker.
- [`list-environments`](#list-environments) — list the environments on the broker.
- [`logout`](#logout) — remove the API key from a profile in the config file.
- [`version`](#version) — print the bidirekt version.

## login

Create an API key on your Profile page in the broker first, as in [API keys](../start/use-the-admin.md#api-keys). Then:

```
$ bidirekt login
Profile [default]: acme
Broker URL: https://broker.acme.example
Create an API key in the Bidirekt admin (Profile → API keys) and paste it here.
API key:
Signed in to https://broker.acme.example as profile acme
```

- `--profile`: the profile to sign in. Without it, `login` asks, and Enter keeps `BIDIREKT_PROFILE`, then `default`.

The URL must start with `http://` or `https://` followed by a host; `http://localhost:8080` is valid. Anything else prints `invalid broker URL "broker.example.com" — use http:// or https:// followed by a host` and is asked again. For a profile that already has a URL, the question shows it, and Enter keeps it: `Broker URL [https://broker.acme.example]: `.

The key is not shown while you type or paste it. A key that does not start with `bdk_` fails with `an API key starts with bdk_`. With an `http://` URL outside `localhost` and `127.0.0.1`, `login` prints the same `warning: the API key travels unencrypted to <url>` as the other commands. It then asks the broker whether it accepts the key, and saves the URL and the key in the profile only when it does. Otherwise nothing is saved, and it fails with `the broker refused this API key`, or with `cannot reach the broker at <url>:` followed by the reason, such as `HTTP 404` or `not a Bidirekt broker`.

A profile is one broker. A company with one broker only needs `default`. A group of companies, or a freelancer working for several clients, keeps one profile per broker, such as `acme` and `globex`. Environments such as `production` and `staging` live inside a broker, so they are never profiles.

After signing in, `login` warns on stderr about what still differs from the new profile:

- `the previous key is still valid — revoke it in the Bidirekt admin (Profile)`, when the profile had another key.
- `BIDIREKT_BROKER_URL and BIDIREKT_API_KEY are set and win over this profile`.
- `only one of BIDIREKT_BROKER_URL and BIDIREKT_API_KEY is set — commands will fail until both or neither are`.

Outside a terminal, such as with stdin from `/dev/null` in a CI job or an agent's shell, it fails with `no terminal to sign in — set BIDIREKT_BROKER_URL and BIDIREKT_API_KEY`. A pipeline sets the two variables instead of signing in.

## create-participant

```
$ bidirekt create-participant petstore_api
petstore_api participant created
```

- `name`: the participant's [name](../concepts/how-the-broker-works.md#participant), lowercase letters and digits, words joined by a single `_` or `-` (`petstore_api`, `petstore-api`), at most 42 characters. Anything else fails with `cannot post participant to broker: participant name must be lowercase letters and digits, words joined by _ or -` or `cannot post participant to broker: participant name must be at most 42 characters`.

Other participants' contracts refer to it by this name, so the name can't change after the first publication. Before it, the admin can [rename the participant](../start/use-the-admin.md#rename-a-participant). After it, a new name means [creating another participant, moving the consumers and deleting the old one](../start/use-the-admin.md#rename-a-participant).

Running it again for an existing name prints `petstore_api participant already exists` and exits `0`, so a pipeline can run it on every build.

A name that a GraphQL subgraph already declares as its [graph](../graphql/graphs.md#declaring-the-graph) is refused, and exits `1`: `cannot post participant to broker: "petstore_graph" is a graph name; pick another participant name`.

## create-environment

```
$ bidirekt create-environment production
production environment created
```

- `name`: the environment's name, such as `production` or `staging`.
- `--after`: the existing environment the new one comes right after. Without it, the new environment goes at the end.

Environments keep the order a version goes through them, which `list-environments` and the broker's pages follow. To put `qa` between `staging` and `production`:

```
$ bidirekt create-environment qa --after staging
qa environment created
```

An `--after` that names no environment fails with `cannot post environment to broker: environment staging not found`, and nothing is created.

Running it again prints `production environment already exists` and exits `0`, and the environment keeps its place even with `--after`. To change the order later, use ↑ and ↓ on the Environments page of the [admin](../start/use-the-admin.md#environments).

## list-participants

```
$ bidirekt list-participants
petstore_api
petstore_reviews
petstore_web
```

One name per line, in alphabetical order. Use it to check a participant's exact name before writing it under `consumes` or passing it to a command. With no participants it prints nothing and exits `0`.

## list-environments

```
$ bidirekt list-environments
staging
production
```

One name per line, in the order configured on the broker. Use it to check an environment's exact name before passing it to `--environment`. With no environments it prints nothing and exits `0`.

## logout

```
$ bidirekt logout --profile acme
Signed out of https://broker.acme.example (profile acme). The key is still valid — revoke it in the Bidirekt admin (Profile)
```

- `--profile`: the profile to sign out of. Without it, `BIDIREKT_PROFILE`, then `default`.

It removes only the key from the config file, without calling the broker: the URL stays, so the next `login` shows it. The key itself keeps working until you revoke it on your Profile page. A profile without a key prints `not signed in on profile acme` and exits `0`. When `BIDIREKT_BROKER_URL` and `BIDIREKT_API_KEY` are set, it also prints `BIDIREKT_BROKER_URL and BIDIREKT_API_KEY are still set and keep signing commands in`.

## version

```
$ bidirekt version
bidirekt version dev
```

`bidirekt --version` and `bidirekt -v` print the same. `dev` is what a binary built without a version prints; a release prints its own.

---
title: Install
seoTitle: "Install the Bidirekt CLI: curl, Homebrew, Docker"
description: Install the bidirekt CLI on Linux or macOS with curl, Homebrew, a GitHub release or Docker, point it at your broker, and add the agent skill.
---

## With curl

```
$ curl -sSfL https://raw.githubusercontent.com/bidirekt/cli/v{{CLI_VERSION}}/install.sh | sh
bidirekt {{CLI_VERSION}} installed to /home/you/.local/bin/bidirekt
```

The script downloads the latest release for your system, checks it against the release's `checksums.txt` and installs it in `~/.local/bin`, without `sudo`. A checksum that does not match stops it before anything is installed. When the directory is not on your `PATH`, it prints the line to add to your shell profile.

To pin a version, pass it to the script, with or without the `v`: `sh -s -- v{{CLI_VERSION}}` and `sh -s -- {{CLI_VERSION}}` install the same release.

`-b` picks the directory. A directory owned by root, such as `/usr/local/bin`, needs `sudo` on the `sh`:

```
$ curl -sSfL https://raw.githubusercontent.com/bidirekt/cli/v{{CLI_VERSION}}/install.sh | sudo sh -s -- -b /usr/local/bin v{{CLI_VERSION}}
```

The CLI is built for Linux and macOS, on `x86_64` and `arm64`.

## With Homebrew

On macOS or Linux with Homebrew, the `bidirekt/tap` tap has the CLI:

```
$ brew tap bidirekt/tap
$ brew trust bidirekt/tap
$ brew install bidirekt
$ bidirekt version
bidirekt version {{CLI_VERSION}}
```

`brew upgrade bidirekt` installs a new release; the tap follows the releases within an hour of each one.

## From the GitHub Release

Every release at https://github.com/bidirekt/cli/releases has one archive per system, named `bidirekt_<version>_<os>_<arch>`: `linux` and `darwin` in `amd64` and `arm64`, as `.tar.gz`. Check the archive against `checksums.txt` before extracting it:

```
$ curl -sSfLO https://github.com/bidirekt/cli/releases/download/v{{CLI_VERSION}}/bidirekt_{{CLI_VERSION}}_linux_amd64.tar.gz
$ curl -sSfLO https://github.com/bidirekt/cli/releases/download/v{{CLI_VERSION}}/checksums.txt
$ sha256sum --check --ignore-missing checksums.txt
bidirekt_{{CLI_VERSION}}_linux_amd64.tar.gz: OK
$ tar -xzf bidirekt_{{CLI_VERSION}}_linux_amd64.tar.gz bidirekt
$ ./bidirekt version
bidirekt version {{CLI_VERSION}}
```

On macOS, `shasum -a 256 --check --ignore-missing checksums.txt` does the same check.

## With Docker

The CLI also ships as a Docker image, `ghcr.io/bidirekt/cli`, for `linux/amd64` and `linux/arm64`. Each release is tagged only with its full version, such as `{{CLI_VERSION}}`; there is no `latest`:

```
$ docker run --rm ghcr.io/bidirekt/cli:{{CLI_VERSION}} version
bidirekt version {{CLI_VERSION}}
```

To publish, mount the project as the working directory and pass the broker's URL in `BIDIREKT_BROKER_URL` and an [API key](use-the-admin.md#api-keys) in `BIDIREKT_API_KEY`. `-e BIDIREKT_API_KEY` without a value passes on the one exported in your shell, so the key stays out of the command line:

```
$ docker run --rm -v "$PWD:/work" -w /work \
    -e BIDIREKT_BROKER_URL=https://broker.acme.example -e BIDIREKT_API_KEY \
    ghcr.io/bidirekt/cli:{{CLI_VERSION}} publish contracts/ --participant petstore_web --version 2.3.0
petstore_web contract publish successful
```

Inside the container, `localhost` is the container itself. To reach the [local broker](run-the-broker.md#local) on `localhost:8080`, add `--network host`; it works on Linux and with Docker Desktop on macOS:

```
$ docker run --rm --network host -v "$PWD:/work" -w /work \
    -e BIDIREKT_BROKER_URL=http://localhost:8080 -e BIDIREKT_API_KEY \
    ghcr.io/bidirekt/cli:{{CLI_VERSION}} publish contracts/ --participant petstore_web --version 2.3.0
petstore_web contract publish successful
```

## Verify a release

Each release is signed by the CLI's release workflow on GitHub, with cosign and no stored key: the image by its digest, and `checksums.txt` with the bundle `checksums.txt.sigstore.json` next to it in the release. The notes of each release at https://github.com/bidirekt/cli/releases show the image digest. The checks below need cosign: https://docs.sigstore.dev/cosign/system_config/installation/ shows how to install it. In the commands below, replace `<tag>` with the release's tag, such as `v{{CLI_VERSION}}`, and `sha256:<digest>` with the digest from its notes.

The install script checks the signature when `cosign` is on your `PATH`: it verifies `checksums.txt` before checking the archive, and installs nothing when the signature does not match. Without `cosign` it checks the sha256 only. A release older than the signing has no bundle; the script says so and installs it.

To check the archive yourself, download `checksums.txt` and its bundle next to the archive, verify the signature, then the archive:

```
$ curl -sSfLO https://github.com/bidirekt/cli/releases/download/<tag>/checksums.txt
$ curl -sSfLO https://github.com/bidirekt/cli/releases/download/<tag>/checksums.txt.sigstore.json
$ cosign verify-blob --bundle checksums.txt.sigstore.json \
    --certificate-identity https://github.com/bidirekt/cli/.github/workflows/release.yml@refs/tags/<tag> \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    checksums.txt
Verified OK
$ sha256sum --check --ignore-missing checksums.txt
```

On macOS, `shasum -a 256 --check --ignore-missing checksums.txt` does the same check.

To check the image:

```
$ cosign verify ghcr.io/bidirekt/cli@sha256:<digest> \
    --certificate-identity https://github.com/bidirekt/cli/.github/workflows/release.yml@refs/tags/<tag> \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

A tag can be pushed again; a digest always names the same image. To run exactly the image you verified, use the digest in place of the tag:

```
$ docker run --rm ghcr.io/bidirekt/cli@sha256:<digest> version
```

## Upgrade

Install the new release the way you installed the CLI:

- **curl**: run the install script again. Without a version it installs the latest release over the one in `~/.local/bin`.
- **Homebrew**: `brew upgrade bidirekt`. The tap follows the releases within an hour of each one.
- **GitHub Release**: download and check the new archive as above, and replace the `bidirekt` binary.
- **Docker**: change the tag, such as `ghcr.io/bidirekt/cli:{{CLI_VERSION}}`.

`bidirekt version` shows the version installed. Upgrade the [broker](run-the-broker.md#upgrade) first: a broker that no longer works with an older CLI answers its first command with the version to install.

## Pointing it at your broker

The CLI has no default broker. For the hosted broker, create an account at https://app.bidirekt.com/signup and an API key at https://app.bidirekt.com/profile/api-keys/new, then run `bidirekt login` and answer `https://bidirekt.cloud` as the broker URL.

For [your own broker](run-the-broker.md), create an API key on its Profile page, as in [API keys](use-the-admin.md#api-keys), then sign in once:

```
$ bidirekt login
Profile [default]:
Broker URL: https://broker.example.com
Create an API key at https://broker.example.com/profile/api-keys/new and paste it here.
API key:
Signed in to https://broker.example.com as profile default
```

A pipeline has no terminal to sign in: set both `BIDIREKT_BROKER_URL` and `BIDIREKT_API_KEY` there instead. Profiles, the config file and the order that wins are in the [CLI reference](../reference/cli.md#broker-address).

## Agent skill

The `bidirekt` skill lets a coding agent write and update the service's contract files from its code, check them with the CLI's read-only commands, and fix them from a `can-i-deploy` report. It needs the CLI and a broker, and reads https://bidirekt.com/llms.txt on every run. A TypeScript, JavaScript, PHP or Go service can instead generate its contract file from annotated code with the [TypeScript SDK](../contracts/typescript-sdk.md), the [PHP SDK](../contracts/php-sdk.md) or the [Go SDK](../contracts/go-sdk.md). Install the skill in the current project:

```
$ npx skills add bidirekt/skills -a claude-code codex -y
```

It writes `.agents/skills/bidirekt/SKILL.md`, `.claude/skills/bidirekt` and `skills-lock.json` in the project. `-a` picks the agents and `-y` skips the questions; [Try on your project](try.md) runs this same command.

`-g` installs it for every project:

```
$ npx skills add bidirekt/skills -g
```

It writes `~/.agents/skills/bidirekt/SKILL.md`, a link in the skills folder of each agent it finds, such as `~/.claude/skills/`, and `~/.agents/.skill-lock.json`. Which agents get it depends on what the `skills` tool detects on your machine. A line `✗ bidirekt → PromptScript: PromptScript does not support global skill installation` comes from the `skills` tool and can be ignored.

The skill follows the `main` branch of https://github.com/bidirekt/skills. Update it with:

```
$ npx skills update
```

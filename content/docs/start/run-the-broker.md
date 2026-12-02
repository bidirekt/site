---
title: Run the broker
description: How to start the broker and Postgres on your machine with Docker Compose or Homebrew, or run its binary without Docker, how to upgrade it, create the admin on the first access and sign in the CLI with their own profile and API key, how to run the broker's Docker image in production with its Postgres database, admin, users, health check and exposure, and what the broker's web UI shows and changes.
---

## Local

To try Bidirekt on your machine, `docker-compose.yaml` in https://github.com/bidirekt/broker starts Postgres and the broker on `localhost:8080`:

```yaml
# Local use only: fixed credentials, broker exposed on localhost:8080.
name: bidirekt

services:
  postgres:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: bidirekt
      POSTGRES_PASSWORD: bidirekt
      POSTGRES_DB: bidirekt
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U bidirekt -d bidirekt"]
      interval: 2s
      timeout: 3s
      retries: 15

  broker:
    image: ghcr.io/bidirekt/broker:0.6.0
    restart: unless-stopped
    environment:
      BIDIREKT_DATABASE_URL: postgres://bidirekt:bidirekt@postgres:5432/bidirekt?sslmode=disable
      BIDIREKT_PUBLIC_URL: http://localhost:8080
      BIDIREKT_TOKEN_SIGNING_KEY: 7gmc2J1gbHNvk40aKN1IkgrFL0Q9gs3tS7vubJ1616E=
    ports:
      - "127.0.0.1:8080:8080"
    depends_on:
      postgres:
        condition: service_healthy

volumes:
  postgres-data:
```

In an empty folder:

```
$ curl -O https://raw.githubusercontent.com/bidirekt/broker/v0.6.0/docker-compose.yaml
$ docker compose up -d
$ curl -s http://localhost:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

The data lives in the `bidirekt_postgres-data` volume, the same from any folder, so it survives `docker compose down` and `up`; `docker compose down -v` erases it. Both containers start again by themselves when Docker restarts. The broker listens on `127.0.0.1` only, so other machines on your network cannot reach it. The compose's `BIDIREKT_TOKEN_SIGNING_KEY` is fixed because the compose is for trying locally; in production, generate your own.

Open http://localhost:8080 in the browser. The first access opens the setup: create the admin with an email and a password of 8 to 128 characters, and you are signed in. Open it at exactly `http://localhost:8080`, the compose's `BIDIREKT_PUBLIC_URL`: from `http://127.0.0.1:8080` the broker refuses every action on its pages.

Give the local broker its own profile, so it never mixes with your real one. In the browser, open **Profile**, then **New API key** (http://localhost:8080/profile/api-keys/new), create a `write` key and copy it: it is shown only once. Then sign in with it:

```
$ bidirekt login --profile local
Broker URL: http://localhost:8080
Create an API key at http://localhost:8080/profile/api-keys/new and paste it here.
API key:
Signed in to http://localhost:8080 as profile local
$ bidirekt create-environment production --profile local
production environment created
```

Every later command needs the profile too, including the ones your coding agent runs: pass `--profile local` each time, or set it once for the shell:

```
$ export BIDIREKT_PROFILE=local
```

## With Homebrew

On a Mac, or Linux with Homebrew, the broker installs as a service that starts at login, with your own Postgres:

```
$ brew tap bidirekt/tap
$ brew trust bidirekt/tap
$ brew install bidirekt-broker
$ createdb bidirekt
$ brew services start bidirekt-broker
$ curl -s http://localhost:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

The first start writes the broker's settings to `$(brew --prefix)/etc/bidirekt/broker.env`, readable only by you: the `bidirekt` database on `localhost:5432`, `http://localhost:8080` as the address, and a generated `BIDIREKT_TOKEN_SIGNING_KEY`. Edit it and run `brew services restart bidirekt-broker` to use another database or port. The log is in `$(brew --prefix)/var/log/bidirekt-broker.log`.

The broker migrates its database when it starts; [Upgrade](#homebrew) has the steps for a new release.

## Without Docker

Every release at https://github.com/bidirekt/broker/releases also has the broker as a binary, `bidirekt-broker_<version>_<os>_<arch>.tar.gz`, for `linux` and `darwin` in `amd64` and `arm64`, next to `checksums.txt`. Check the archive before extracting it, then run the binary with the [variables](#production) the image takes:

```
$ curl -sSfLO https://github.com/bidirekt/broker/releases/download/v0.6.0/bidirekt-broker_0.6.0_linux_amd64.tar.gz
$ curl -sSfLO https://github.com/bidirekt/broker/releases/download/v0.6.0/checksums.txt
$ sha256sum --check --ignore-missing checksums.txt
bidirekt-broker_0.6.0_linux_amd64.tar.gz: OK
$ tar -xzf bidirekt-broker_0.6.0_linux_amd64.tar.gz bidirekt-broker
$ BIDIREKT_DATABASE_URL=postgres://bidirekt@localhost:5432/bidirekt \
  BIDIREKT_PUBLIC_URL=http://localhost:8080 \
  BIDIREKT_TOKEN_SIGNING_KEY=$(openssl rand -base64 32) \
  ./bidirekt-broker
```

Keep the signing key once generated: a new one signs out everyone signed in. Run it under your init system, such as systemd, to start it at boot and restart it when it exits.

## Production

The broker is self-hosted. It ships as a Docker image, for `linux/amd64` and `linux/arm64`:

```
ghcr.io/bidirekt/broker:0.6.0
```

Each release is tagged `X.Y.Z`, `X.Y`, `X` and `latest`. In production, pin the full version, `0.6.0`, and change it on purpose.

The image runs as a non-root user and has no shell. It needs one Postgres database, which it migrates on start. It is configured only through environment variables:

| Variable | Default | What it does |
|---|---|---|
| `BIDIREKT_DATABASE_URL` | required | The Postgres connection URL, such as `postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require`. Pool and TLS settings go in its parameters (`pool_max_conns=10`, `sslmode=require`). Without it the broker exits with `BIDIREKT_DATABASE_URL is required`. |
| `BIDIREKT_LISTEN_ADDR` | `:8080` | The address the broker listens on. |
| `BIDIREKT_DATABASE_CONNECT_RETRIES` | `10` | How many times the broker tries to reach the database on start: each attempt waits up to 5s (or the URL's `connect_timeout`), with 2s between attempts. When they run out, the broker exits with code 1. |
| `BIDIREKT_PUBLIC_URL` | required | The address people and the CLI open the broker at, such as `https://bidirekt.example.com`. It builds the invite and reset links, and page actions from any other address are refused. |
| `BIDIREKT_TRUSTED_PROXIES` | none | The reverse proxies in front of the broker, as a comma-separated list of IPs or CIDRs, such as `172.17.0.1` or `10.0.0.5,10.0.0.6`. See [Exposing it](#exposing-it). |
| `BIDIREKT_TOKEN_SIGNING_KEY` | required | The key that signs the tokens `POST /api/sign-in` issues, as base64 of at least 32 bytes. Generate it once with `openssl rand -base64 32` and keep it: changing it invalidates the tokens already issued. [API keys](#api-keys) do not depend on it and keep working. |

### Start-up checks

The broker checks `BIDIREKT_PUBLIC_URL`, `BIDIREKT_TRUSTED_PROXIES` and `BIDIREKT_TOKEN_SIGNING_KEY` before it connects to the database, and refuses to start, with exit code 1, when one is missing or unsafe. It never corrects a value. The message names the variable and the rule:

- `BIDIREKT_PUBLIC_URL is required`
- `BIDIREKT_PUBLIC_URL must use https, or http on localhost or 127.0.0.1`
- `BIDIREKT_PUBLIC_URL must be an origin (scheme://host[:port]) without a path, query, fragment or userinfo`: `https://bidirekt.example.com/` (trailing `/`) and `https://bidirekt.example.com/broker` are refused.
- `BIDIREKT_PUBLIC_URL must have a lower-case host`
- `BIDIREKT_PUBLIC_URL must have an ASCII host (write an international name in its xn-- form)`: `https://bücher.example` is refused; `https://xn--bcher-kva.example` is accepted.
- `BIDIREKT_PUBLIC_URL must have a port from 1 to 65535 without leading zeros`
- `BIDIREKT_PUBLIC_URL must not write out the default port`: `https://bidirekt.example.com:443` is refused.
- `BIDIREKT_TRUSTED_PROXIES must be a comma-separated list of IPs or CIDRs, without spaces or empty entries`
- `BIDIREKT_TOKEN_SIGNING_KEY is required`
- `BIDIREKT_TOKEN_SIGNING_KEY must be base64 of at least 32 bytes, such as the output of openssl rand -base64 32`

### Postgres on another machine

With a managed database, or Postgres on its own server, pass its URL:

```
$ docker run -d --name bidirekt-broker --restart unless-stopped \
    -p 127.0.0.1:8080:8080 \
    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require' \
    -e BIDIREKT_PUBLIC_URL=https://bidirekt.example.com \
    -e BIDIREKT_TOKEN_SIGNING_KEY='<signing-key>' \
    ghcr.io/bidirekt/broker:0.6.0
```

### Postgres on the same VPS

Inside the container, `localhost` is the container itself, not the VPS. `--add-host` makes `host.docker.internal` point at the VPS:

```
$ docker run -d --name bidirekt-broker --restart unless-stopped \
    -p 127.0.0.1:8080:8080 \
    --add-host host.docker.internal:host-gateway \
    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@host.docker.internal:5432/bidirekt' \
    -e BIDIREKT_PUBLIC_URL=https://bidirekt.example.com \
    -e BIDIREKT_TOKEN_SIGNING_KEY='<signing-key>' \
    ghcr.io/bidirekt/broker:0.6.0
```

Postgres must listen on the Docker bridge, not only on `127.0.0.1`: add the bridge address to `listen_addresses` in `postgresql.conf` (for example `listen_addresses = 'localhost,172.17.0.1'`), and allow the Docker network in `pg_hba.conf` (for example `host bidirekt bidirekt 172.16.0.0/12 scram-sha-256`).

### Postgres choices

Nothing here is required. These are the choices worth making:

- Postgres 17 or newer: the local compose runs 17, and the broker's tests run on 18.
- `sslmode=require` in the URL whenever the database is on another machine.
- A dedicated user with a strong password, owning only the broker's database.
- Port `5432` never exposed to the internet.
- Regular backups: the database holds every contract and deployment.
- A managed database (RDS, Cloud SQL, Neon…) is a valid choice: give the broker its URL.

### Admin and users

The admin is created on the first access: until it exists, every page of the broker opens the setup, where you create it with an email and a password of 8 to 128 characters. After that the setup is gone, and the admin signs in at `<BIDIREKT_PUBLIC_URL>/sign-in` with that email and password.

The admin is a user with the permission `admin`: it does everything a `write` user does, uses the API with an [API key](#api-keys) like any user, has a Profile page, and is the only one who manages users, on the Users page:

- **Invite a user** with an email and a permission: `read` lets them see every page of the [web UI](#web-ui), list participants and environments, validate contracts and ask can-i-deploy; `write` adds publishing, recording deployments, creating participants and environments, and renaming and reordering environments. The broker shows an invite link once: send it to them. It works once, for 24 hours.
- The user opens the link, sets a password of 8 to 128 characters, and signs in with their email.
- **Edit** changes a user's email or permission. **Deactivate** ends their sessions at once, revokes their API keys and stops their link; **Reactivate** lets them in again, with no API keys. Users are never deleted.
- **New reset link** gives an active user a link to set a new password, **New invite link** gives an invited user a new invite. Each new link stops the previous one.

A signed-in user changes their own password and creates their [API keys](#api-keys) on the Profile page. A session ends after 8 hours without use, or 7 days after sign-in.

Failed sign-ins are limited per IP, over 15 minutes: after 10 for one email, that account's next attempts from that IP get `too many attempts, try again later`; after 50 for any accounts, every attempt from that IP does. Successful sign-ins never count.

### API keys

The CLI and CI sign in to the broker with an API key. Every user, the admin included, creates their own on the Profile page (`/profile`), with **New API key**:

- **Name**: where the key runs, such as `laptop` or `payments CI`, up to 100 characters.
- **Permission**: `read` runs `can-i-deploy` and `validate` and lists participants and environments; `write` adds publishing contracts, recording deployments, creating participants and environments, and renaming environments. A key never does more than its user: a `read` user only gets `read`. The admin's keys are `read` or `write` too, since users are managed only on the pages.
- **Expires**: in 30, 90 or 365 days, or never. 90 days is chosen at first.

The broker shows the key once, right after it is created: copy it then, and paste it into [`bidirekt login`](../reference/cli.md#login) or into the CI secret for `BIDIREKT_API_KEY`. Every key starts with `bdk_`. The broker keeps only a hash of it, so a lost key can't be shown again: revoke it and create another.

The Profile page lists your keys with their name, the start of the key (`bdk_` and 8 more characters), the permission, when each was created, last used and expires. **Revoke** stops a key at once; the CLI then gets `not signed in to <broker> — run "bidirekt login" or set BIDIREKT_BROKER_URL and BIDIREKT_API_KEY`. An expired key stops working at that moment and shows as `expired` until the broker deletes it on its next start. When the admin lowers a user's permission, the user's keys act with the lower one, and the list shows it next to the key's own, such as `write · acts as read`.

The admin sees the keys of every other user on the Users page, with **API keys** on each user's row: the same list, and **Revoke** on each key. The admin's own keys appear only on the admin's Profile.

**Deactivate** revokes every key of the user, and **Reactivate** does not bring them back: the user creates new ones. Changing your password on the Profile page, or setting a new one from a reset link, does not revoke your keys.

### Health

`GET /health` answers `200` without touching the database, with the version running:

```
$ curl -s http://127.0.0.1:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

The image's own Docker healthcheck calls it, so `docker ps` shows the container as `healthy`. On `docker stop`, the broker finishes the requests in flight, for up to 8 seconds, and exits.

### Exposing it

The broker does not serve TLS. Put a reverse proxy of your choice in front of it, such as Caddy or Nginx, to serve HTTPS: outside `localhost` and `127.0.0.1`, `BIDIREKT_PUBLIC_URL` must be `https://`. Every example on this page publishes the port on `127.0.0.1` only, so only the proxy reaches it. Until the admin exists, whoever opens `BIDIREKT_PUBLIC_URL` first creates it: create it right after the first start, before the proxy lets anyone else in.

Open the broker at exactly `BIDIREKT_PUBLIC_URL`, and give the CLI that address too. From any other address, even one that reaches the same broker, its pages refuse every action.

Behind a proxy, every request reaches the broker from the proxy's address, so the sign-in limit would count everyone's failures together. List that address in `BIDIREKT_TRUSTED_PROXIES`. With the broker in Docker and the proxy on the same host, as on this page, that address is the Docker network's gateway, not `127.0.0.1`: `docker network inspect bridge -f '{{range .IPAM.Config}}{{.Gateway}}{{end}}'` prints it, usually `172.17.0.1`. The broker then takes the client's IP from the `X-Forwarded-For` header, read from the right past the listed proxies, so a value the client writes in the header changes nothing. From any other address the header is ignored. Without the variable the header is always ignored.

## Upgrade

The broker migrates its database when it starts, and a migration does not go back. Back the database up before every upgrade, and keep the backup until the new version runs. The releases are listed at https://github.com/bidirekt/broker/releases.

```
$ pg_dump --format=custom --file=bidirekt-$(date +%Y%m%d).dump 'postgres://bidirekt:<password>@db.example.com:5432/bidirekt'
```

`pg_restore --clean --dbname='<the same URL>' bidirekt-<date>.dump` puts it back. After an upgrade, `/health` shows the version running.

### Docker Compose

Back up from the `postgres` service, then change the broker's tag in `docker-compose.yaml`, such as `ghcr.io/bidirekt/broker:0.6.0`, and start it again. The data stays in the `bidirekt_postgres-data` volume:

```
$ docker compose exec -T postgres pg_dump --format=custom -U bidirekt bidirekt > bidirekt-$(date +%Y%m%d).dump
$ docker compose up -d
$ curl -s http://localhost:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

### Docker

Pull the new tag, replace the container with the same `docker run` and the new tag, and check it:

```
$ docker pull ghcr.io/bidirekt/broker:0.6.0
$ docker stop bidirekt-broker && docker rm bidirekt-broker
$ docker run -d --name bidirekt-broker ... ghcr.io/bidirekt/broker:0.6.0
$ curl -s http://127.0.0.1:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

### Homebrew

```
$ pg_dump --format=custom --file=bidirekt-$(date +%Y%m%d).dump bidirekt
$ brew upgrade bidirekt-broker
$ brew services restart bidirekt-broker
$ curl -s http://localhost:8080/health
{"status":"ok","brokerVersion":"0.6.0","apiVersion":2}
```

`brew upgrade` replaces the binary but does not restart the service: the old version keeps running until the restart. `broker.env` is left as it is.

### Binary

Download and check the new archive as in [Without Docker](#without-docker), replace the `bidirekt-broker` binary with it, and restart the broker the way you run it, such as `systemctl restart` for a systemd service.

### The CLI

Upgrade the broker first, then the CLI ([Install](install.md#upgrade)). A broker that no longer works with an older CLI says so on its first command, with the version to install: `bidirekt <version> doesn't work with this broker (<broker version>); upgrade bidirekt to <minimum version> or later`.

## Web UI

Signed in at `BIDIREKT_PUBLIC_URL`, the broker's pages show everything it stores. Every user, `read` included, sees every page below; the forms that change something appear only to `write` and `admin` users.

The menu is Overview, Compatibility, Participants, Environments, Users (admin only) and Profile. Pages that list many rows show 25 per page, with numbered pages.

- **Overview** (`/`): the headline says how many participants have a newest version that can't move on, or that every newest version can move on. Below it, the environments in their order, each with how many participants run there, and between two environments how many newest versions are blocked from entering the next one and how many are ready to enter it. Two charts cover the last 14 days, the can-i-deploy answers (yes and no) and the deployments per day, each with a **View as table** toggle. Three cards show the number of participants, the deployments and can-i-deploy answers of the last 7 days, and how many running participants a blocked newest version would break. An empty broker shows the steps to start: create an API key on your Profile and run `bidirekt login`, then `create-participant`, `create-environment`, `publish`, `can-i-deploy`, deploy and `record-deployment`.
- **Activity** (`/activity`, from **See all activity** on the Overview): every deployment and can-i-deploy answer, newest first, grouped by day. It filters by type (everything, deployments, checks or blocked only), by environment and by participant name.
- **Compatibility** (`/compatibility`): every participant as a row and every environment as a column. Each cell says where the participant's newest version stands in that environment, with a short reason: **Up to date** (it is deployed there), **Blocked** (its last can-i-deploy there said no, and which participants it breaks), **Ready** (its last can-i-deploy there said yes, but it is not deployed yet) or **Not asked** (no can-i-deploy there yet). The tabs are Needs attention, the default, with the participants that have a Blocked or Ready cell, then Blocked, Ready to deploy and All. An environment filter and a name filter narrow the list. Opening a row lists the participants its newest version was checked against, with each one's result per environment.
- **Check** (`/checks/<id>`): one [can-i-deploy report](../ship/can-i-deploy.md#the-report), with the same lines the CLI prints: the answer, the breaks grouped by field, and each fix, side by side when both participants have one, the participant being deployed marked. A yes lists what it was compared with, or that nothing was deployed in the environment. A graph counterpart links to its graph page.
- **Participants** (`/participants`): every participant, with how many participants it calls, how many call it and when its newest version was published. A tab lists those that never published, and a filter finds one by name. Each participant has four tabs:
  - **Overview**: whether its newest version can go to each environment, with the same states as Compatibility, then the participants it calls (its providers) and the participants that call it (its consumers). A GraphQL subgraph deployed in an environment has a link to its graph on that environment's row, as `graph petstore_graph`.
  - **Versions**: every published version, the newest marked, with the environments where each one runs now.
  - **Deployments**: every deployment, for all environments or one, with a note when it was a rollback.
  - **Checks**: every can-i-deploy answer, or only the blocked ones, each linking to its check page.
- **Version** (`/participants/<name>/versions/<version>`): where the version stands in each environment (deployed now, blocked, ready, not deployed or not asked), and the contract files exactly as they were published.
- **Graph** (`/graphs/<name>`): a GraphQL graph, with the subgraphs deployed in each environment and whether they compose, with every composition error ([The graph page](../graphql/graphs.md#the-graph-page)).
- **Environments** (`/environments`): every environment in its configured order, the order a version goes through them, with how many participants run there and its last deployment. Compatibility and the Overview follow this order. A `write` user moves an environment with ↑ and ↓. Each environment has a header with how many participants run there, its last deployment and how many newest versions are blocked from coming in, linking to Compatibility. It has three tabs:
  - **Running now**: each participant running there, with its version and since when.
  - **Deployments**: every deployment to it, with a note when it was a rollback.
  - **Checks**: every can-i-deploy answer about it, or only the blocked ones, each linking to its check page.

A `write` user also creates participants and environments, and renames and reorders environments, from these pages:

- **Create participant** and **Create environment** work as `create-participant` and `create-environment` do, except that a name already in use is an error: `participant already exists` or `environment already exists`. **Comes after** places a new environment as [`--after`](../reference/cli.md#create-environment) does. A participant can't take the name of a GraphQL graph either ([create-participant](../reference/cli.md#create-participant)).
- **Rename** an environment at any time, from its page or with `POST /api/environments/rename` and `{"oldName":"production","newName":"prod"}`. Its deployments and checks stay with it, and each stored check keeps the name the environment had when it was asked. A pipeline that still passes the old name gets `environment not found` until it is updated.

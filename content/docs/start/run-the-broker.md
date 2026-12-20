---
title: Run the broker
seoTitle: "Run the Bidirekt broker: Docker Compose, Homebrew, production"
description: "Start the Bidirekt broker and Postgres locally with Docker Compose or Homebrew, then run it in production: admin, health check, upgrades."
---

## Local

To try Bidirekt on your machine, `docker-compose.yaml` in https://github.com/bidirekt/bidirekt starts Postgres and the broker on `localhost:8080`:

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
    image: ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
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
$ curl -O https://raw.githubusercontent.com/bidirekt/bidirekt/v{{BROKER_VERSION}}/docker-compose.yaml
$ docker compose up -d
$ curl -s http://localhost:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

The data lives in the `bidirekt_postgres-data` volume, the same from any folder, so it survives `docker compose down` and `up`; `docker compose down -v` erases it. Both containers start again by themselves when Docker restarts. The broker listens on `127.0.0.1` only, so other machines on your network cannot reach it. The compose's `BIDIREKT_TOKEN_SIGNING_KEY` is fixed because the compose is for trying locally; in production, generate your own.

Open http://localhost:8080 in the browser. The first access opens the setup: create the admin with an email and a password of 8 to 128 characters, and you are signed in. Open it at exactly `http://localhost:8080`, the compose's `BIDIREKT_PUBLIC_URL`: from `http://127.0.0.1:8080` the broker refuses every action on its pages.

Give the local broker its own profile, so it never mixes with your real one. In the browser, open **Profile**, then **New API key** (http://localhost:8080/profile/api-keys/new), create a `write` key and copy it: it is shown only once ([API keys](use-the-admin.md#api-keys) shows it step by step). Then sign in with it:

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
$ curl -s http://localhost:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

The first start writes the broker's settings to `$(brew --prefix)/etc/bidirekt/broker.env`, readable only by you: the `bidirekt` database on `localhost:5432`, `http://localhost:8080` as the address, and a generated `BIDIREKT_TOKEN_SIGNING_KEY`. Edit it and run `brew services restart bidirekt-broker` to use another database or port. The log is in `$(brew --prefix)/var/log/bidirekt-broker.log`.

The broker migrates its database when it starts; [Upgrade](#homebrew) has the steps for a new release.

## Without Docker

Every release at https://github.com/bidirekt/bidirekt/releases also has the broker as a binary, `bidirekt-broker_<version>_<os>_<arch>.tar.gz`, for `linux` and `darwin` in `amd64` and `arm64`, next to `checksums.txt`. Check the archive before extracting it, then run the binary with the [variables](#production) the image takes:

```
$ curl -sSfLO https://github.com/bidirekt/bidirekt/releases/download/v{{BROKER_VERSION}}/bidirekt-broker_{{BROKER_VERSION}}_linux_amd64.tar.gz
$ curl -sSfLO https://github.com/bidirekt/bidirekt/releases/download/v{{BROKER_VERSION}}/checksums.txt
$ sha256sum --check --ignore-missing checksums.txt
bidirekt-broker_{{BROKER_VERSION}}_linux_amd64.tar.gz: OK
$ tar -xzf bidirekt-broker_{{BROKER_VERSION}}_linux_amd64.tar.gz bidirekt-broker
$ BIDIREKT_DATABASE_URL=postgres://bidirekt@localhost:5432/bidirekt \
  BIDIREKT_PUBLIC_URL=http://localhost:8080 \
  BIDIREKT_TOKEN_SIGNING_KEY=$(openssl rand -base64 32) \
  ./bidirekt-broker
```

Keep the signing key once generated: a new one signs out everyone signed in. Run it under your init system, such as systemd, to start it at boot and restart it when it exits.

## Production

The broker is self-hosted. It ships as a Docker image, for `linux/amd64` and `linux/arm64`:

```
ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
```

Each release is tagged `X.Y.Z`, `X.Y`, `X` and `latest`. In production, pin the full version, `{{BROKER_VERSION}}`, and change it on purpose.

The image runs as a non-root user and has no shell. It needs one Postgres database, which it migrates on start. It is configured only through environment variables:

| Variable | Default | What it does |
|---|---|---|
| `BIDIREKT_DATABASE_URL` | required | The Postgres connection URL, such as `postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require`. Pool and TLS settings go in its parameters (`pool_max_conns=10`, `sslmode=require`). Without it the broker exits with `BIDIREKT_DATABASE_URL is required`. |
| `BIDIREKT_LISTEN_ADDR` | `:8080` | The address the broker listens on. |
| `BIDIREKT_DATABASE_CONNECT_RETRIES` | `10` | How many times the broker tries to reach the database on start: each attempt waits up to 5s (or the URL's `connect_timeout`), with 2s between attempts. When they run out, the broker exits with code 1. |
| `BIDIREKT_PUBLIC_URL` | required | The address people and the CLI open the broker at, such as `https://bidirekt.example.com`. It builds the invite and reset links, and page actions from any other address are refused. |
| `BIDIREKT_TRUSTED_PROXIES` | none | The reverse proxies in front of the broker, as a comma-separated list of IPs or CIDRs, such as `172.17.0.1` or `10.0.0.5,10.0.0.6`. See [Exposing it](#exposing-it). |
| `BIDIREKT_TOKEN_SIGNING_KEY` | required | The key that signs the tokens `POST /api/sign-in` issues, as base64 of at least 32 bytes. Generate it once with `openssl rand -base64 32` and keep it: changing it invalidates the tokens already issued. [API keys](use-the-admin.md#api-keys) do not depend on it and keep working. |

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
    ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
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
    ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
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

The admin is created on the first access: until it exists, every page of the broker opens the setup, where you create it with an email and a password of 8 to 128 characters. After that the setup is gone, and the admin signs in at `<BIDIREKT_PUBLIC_URL>/sign-in` with that email and password. To create it before anyone can open the broker, run [`create-admin`](#migrate-and-create-the-admin-from-the-command-line) after `migrate` instead.

The admin is a user with the permission `admin`. It invites and manages the other users, and every user creates their own API keys for the CLI and CI, in the admin: see [Use the admin](use-the-admin.md), with [Users](use-the-admin.md#users), [API keys](use-the-admin.md#api-keys) and [Permissions](use-the-admin.md#permissions).

Failed sign-ins are limited per IP, over 15 minutes: after 10 for one email, that account's next attempts from that IP get `too many attempts, try again later`; after 50 for any accounts, every attempt from that IP does. Successful sign-ins never count.

### Migrate and create the admin from the command line

The image and the binary also run two commands that do one job against the database and exit, without starting the broker. They read only `BIDIREKT_DATABASE_URL` and `BIDIREKT_DATABASE_CONNECT_RETRIES`. Write the command after the image, or after the binary.

`migrate` migrates the database and exits with code 0, or 1 when it fails. The broker still migrates when it starts, so this is optional: use it to migrate in its own step, such as before the new version starts in a deploy:

```
$ docker run --rm \
    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require' \
    ghcr.io/bidirekt/broker:{{BROKER_VERSION}} migrate
```

`create-admin --email <email>` creates the admin without the setup, on a database `migrate` has migrated. It reads the admin's password hash on stdin, never the password itself: an argon2id hash as a PHC string, `$argon2id$v=19$m=<memory>,t=<time>,p=<threads>$<salt>$<key>`. Any tool that writes one works, such as the `argon2` command (`brew install argon2`, or `apt install argon2`). The broker only sees the hash, so it cannot check the password: choose one of 8 to 128 characters, as the setup asks. These commands hash the password with the settings the broker uses for its own hashes, migrate the database, then create the admin:

```
$ read -rs PASSWORD
$ printf '%s' "$PASSWORD" | argon2 "$(openssl rand -base64 16)" -id -e -k 19456 -t 2 -p 1 > admin.hash
$ docker run --rm \
    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require' \
    ghcr.io/bidirekt/broker:{{BROKER_VERSION}} migrate
$ docker run --rm -i \
    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require' \
    ghcr.io/bidirekt/broker:{{BROKER_VERSION}} create-admin --email admin@example.com < admin.hash
created the admin admin@example.com
```

With the binary, the same commands are `./bidirekt-broker migrate` and `./bidirekt-broker create-admin --email admin@example.com < admin.hash`, with `BIDIREKT_DATABASE_URL` set. It can run again: when the admin already has that email, it changes nothing and exits with code 0, printing `the admin admin@example.com already exists, nothing changed`. Otherwise it exits with code 1 and says why:

- `create-admin: another admin already exists`
- `create-admin: a user who is not the admin already has this email`
- `create-admin: --email is not a valid email address`
- `create-admin: stdin is not an argon2id PHC string ($argon2id$v=19$m=<memory>,t=<time>,p=<threads>$<salt>$<key>)`

### Health

`GET /livez` answers `200` without touching the database, with the version running:

```
$ curl -s http://127.0.0.1:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

The image's own Docker healthcheck calls it, so `docker ps` shows the container as `healthy`.

`GET /readyz` pings the database: it answers `200` with `{"status":"ok"}` when the database is reachable, and `503` when it is not. Point a load balancer's or orchestrator's readiness check at it, and the liveness check at `/livez`. On `docker stop`, the broker finishes the requests in flight, for up to 8 seconds, and exits.

### Exposing it

The broker does not serve TLS. Put a reverse proxy of your choice in front of it, such as Caddy or Nginx, to serve HTTPS: outside `localhost` and `127.0.0.1`, `BIDIREKT_PUBLIC_URL` must be `https://`. Every example on this page publishes the port on `127.0.0.1` only, so only the proxy reaches it. Until the admin exists, whoever opens `BIDIREKT_PUBLIC_URL` first creates it: create it right after the first start, before the proxy lets anyone else in, or before the first start with [`create-admin`](#migrate-and-create-the-admin-from-the-command-line), after `migrate`.

Open the broker at exactly `BIDIREKT_PUBLIC_URL`, and give the CLI that address too. From any other address, even one that reaches the same broker, its pages refuse every action.

Behind a proxy, every request reaches the broker from the proxy's address, so the sign-in limit would count everyone's failures together. List that address in `BIDIREKT_TRUSTED_PROXIES`. With the broker in Docker and the proxy on the same host, as on this page, that address is the Docker network's gateway, not `127.0.0.1`: `docker network inspect bridge -f '{{range .IPAM.Config}}{{.Gateway}}{{end}}'` prints it, usually `172.17.0.1`. The broker then takes the client's IP from the `X-Forwarded-For` header, read from the right past the listed proxies, so a value the client writes in the header changes nothing. From any other address the header is ignored. Without the variable the header is always ignored.

## Verify a release

Each release is signed by the broker's release workflow on GitHub, with cosign and no stored key: the image by its digest, and `checksums.txt` with the bundle `checksums.txt.sigstore.json` next to it in the release. The notes of each release at https://github.com/bidirekt/bidirekt/releases show the image digest. The checks below need cosign: https://docs.sigstore.dev/cosign/system_config/installation/ shows how to install it. In the commands below, replace `<tag>` with the release's tag, such as `v{{BROKER_VERSION}}`, and `sha256:<digest>` with the digest from its notes.

To check the image:

```
$ cosign verify ghcr.io/bidirekt/broker@sha256:<digest> \
    --certificate-identity https://github.com/bidirekt/bidirekt/.github/workflows/release.yml@refs/tags/<tag> \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

A tag can be pushed again; a digest always names the same image. To run exactly the image you verified, pin it by digest in place of the tag, in `docker run` or in the compose:

```yaml
  broker:
    image: ghcr.io/bidirekt/broker@sha256:<digest>
```

To check a binary from [Without Docker](#without-docker), download `checksums.txt` and its bundle next to the archive, verify the signature, then the archive:

```
$ curl -sSfLO https://github.com/bidirekt/bidirekt/releases/download/<tag>/checksums.txt
$ curl -sSfLO https://github.com/bidirekt/bidirekt/releases/download/<tag>/checksums.txt.sigstore.json
$ cosign verify-blob --bundle checksums.txt.sigstore.json \
    --certificate-identity https://github.com/bidirekt/bidirekt/.github/workflows/release.yml@refs/tags/<tag> \
    --certificate-oidc-issuer https://token.actions.githubusercontent.com \
    checksums.txt
Verified OK
$ sha256sum --check --ignore-missing checksums.txt
```

On macOS, `shasum -a 256 --check --ignore-missing checksums.txt` does the same check.

## Upgrade

The broker migrates its database when it starts, and a migration does not go back. Back the database up before every upgrade, and keep the backup until the new version runs. The releases are listed at https://github.com/bidirekt/bidirekt/releases.

```
$ pg_dump --format=custom --file=bidirekt-$(date +%Y%m%d).dump 'postgres://bidirekt:<password>@db.example.com:5432/bidirekt'
```

`pg_restore --clean --dbname='<the same URL>' bidirekt-<date>.dump` puts it back. After an upgrade, `/livez` shows the version running.

### Docker Compose

Back up from the `postgres` service, then change the broker's tag in `docker-compose.yaml`, such as `ghcr.io/bidirekt/broker:{{BROKER_VERSION}}`, and start it again. The data stays in the `bidirekt_postgres-data` volume:

```
$ docker compose exec -T postgres pg_dump --format=custom -U bidirekt bidirekt > bidirekt-$(date +%Y%m%d).dump
$ docker compose up -d
$ curl -s http://localhost:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

### Docker

Pull the new tag, replace the container with the same `docker run` and the new tag, and check it:

```
$ docker pull ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
$ docker stop bidirekt-broker && docker rm bidirekt-broker
$ docker run -d --name bidirekt-broker ... ghcr.io/bidirekt/broker:{{BROKER_VERSION}}
$ curl -s http://127.0.0.1:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

### Homebrew

```
$ pg_dump --format=custom --file=bidirekt-$(date +%Y%m%d).dump bidirekt
$ brew upgrade bidirekt-broker
$ brew services restart bidirekt-broker
$ curl -s http://localhost:8080/livez
{"status":"ok","brokerVersion":"{{BROKER_VERSION}}","apiVersion":2}
```

`brew upgrade` replaces the binary but does not restart the service: the old version keeps running until the restart. `broker.env` is left as it is.

### Binary

Download and check the new archive as in [Without Docker](#without-docker), replace the `bidirekt-broker` binary with it, and restart the broker the way you run it, such as `systemctl restart` for a systemd service.

### The CLI

Upgrade the broker first, then the CLI ([Install](install.md#upgrade)). A broker that no longer works with an older CLI says so on its first command, with the version to install: `bidirekt <version> doesn't work with this broker (<broker version>); upgrade bidirekt to <minimum version> or later`.

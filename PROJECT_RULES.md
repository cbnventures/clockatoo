# PROJECT_RULES.md

<!--
PROJECT_RULES.md records the repository's current, enforceable operating contract. Describe what
exists and how contributors work with it today. Product aspirations, future capabilities, and
unresolved product decisions belong in VISION.md.

Keep the top-level sections below in this order. If an enforceable repository rule does not fit a
canonical section, add a descriptive third-level heading under "Additional Project Rules" rather
than creating another second-level section. Do not hard-code tool, dependency, platform, or
release versions; point to the authoritative manifest or configuration instead.

Follow the "Vision and Project Rules" section of conventions/nova.md: describe the present only,
write no counts, do not restate rules owned by CLAUDE.md, AGENTS.md, GEMINI.md, or conventions/*.md, and
keep this guide comment under any section that has no content yet instead of writing filler.
-->

## Project Identity

### Name and Description

- **Project name:** Clockatoo
- **Description:** A self-hosted employee time clock that staff use from their phone's browser.
- **Primary languages:** TypeScript
- **Frameworks / runtimes:** Node.js, Express, and a Docker image that Nova's Docker recipe generates

### Repository URL

- **URL:** https://github.com/cbnventures/clockatoo

## Repository Structure

### Repository Layout

```text
clockatoo/
├── .github/               — Nova-generated workflows and issue templates
├── apps/
│   ├── docs/              — Docusaurus documentation site published to clockatoo.cbnventures.io
│   └── server/            — The app: HTTP server, self-test command, and library adapters
├── assets/                — Project-owned supporting assets
├── conventions/           — Nova-managed coding conventions
├── packages/
│   └── docker/            — Image manifest and the Nova-generated image files
├── scripts/               — Repository maintenance scripts
├── tests/                 — Root contract tests
├── compose.yml            — Nova-generated Compose file
├── Dockerfile             — Nova-generated image build
├── nova.config.json       — Nova project, workspace, workflow, and recipe configuration
└── package.json           — Root workspace manifest and scripts
```

### Source Structure

`apps/server/src` holds the server source:

- **Top level** — App wiring, deploy-time settings, the process entry point, and the self-test checks.
- **`bin/`** — Entry points for commands (`selftest`, `reset-admin`, and `verify-history`).
- **`lib/`** — Adapters for `better-sqlite3`, jpeg-js (run in a worker thread with a time limit), pdfkit, write-excel-file, and qrcode, plus core domain modules (network/IP rules, password hashing, clock adapter, schema migrations, hash-chained history, settings, people, authentication, office networks, staff notice, and punch recording).
- **`routes/`** — Express route modules for authentication, people, office settings, staff notices, punches, and the built web shell.
- **`web/`** — Phone-first React + Vite web application compiled into `apps/server/build/web`.
- **`types/`** — Declaration files that mirror the source tree.
- **`tests/`** — Vitest suites that mirror the source tree. Their declarations live under `types/tests/`.

Playwright end-to-end tests live in `apps/server/e2e/`. The root `tests/` folder holds repository contract tests, with their declarations in `tests/types/`.

### Key Files

| File                                | Purpose                                                                                   | When to modify                                                            |
|-------------------------------------|-------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| `apps/server/src/config.ts`         | Deploy-time settings: the fixed port and the bind address                                 | A deploy-time setting is added or changed                                 |
| `apps/server/src/selftest.ts`       | The self-test checks and the report they print                                            | An adapter is added, replaced, or changes what it relies on               |
| `apps/server/src/bin/selftest.ts`   | Entry point of the self-test command                                                      | The command's output or exit code changes                                 |
| `apps/server/src/lib/image.ts`      | Photo limits, JPEG inspection, and re-encoding                                            | The photo rules change                                                    |
| `packages/docker/manifest.json`     | Image and Compose settings: service, port, health path, and volumes                       | Any Docker or Compose change, followed by `nova recipe docker sync-image` |
| `nova.config.json`                  | Nova identity, workspaces, workflows, recipes, and environment prefixes                   | Identity, workspace, workflow, or recipe changes                          |
| `tests/banned-dependencies.test.ts` | Keeps face, vision, and machine-learning packages and cloud AI clients out of the install | A new package family needs banning                                        |

## Build and Tooling

### Prerequisites

| Tool              | Version source                     | Purpose                                                      |
|-------------------|------------------------------------|--------------------------------------------------------------|
| Node.js           | `engines` in `package.json`        | Runs the tools, the tests, and the app                       |
| npm               | `packageManager` in `package.json` | Installs the workspaces                                      |
| Docker and Buildx | Not pinned                         | The Dockerfile check in `npm run check`, and the image build |

### Commands

| Command                                             | What it does                                                                                                     |
|-----------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| `npm install`                                       | Installs the workspaces and links a globally linked local Nova checkout through `scripts/link-nova.mjs`          |
| `npm run dev`                                       | Starts the server from source on port 22606 and restarts it on changes                                           |
| `npm run prod`                                      | Starts the built server                                                                                          |
| `npm run check`                                     | Lints, type-checks, and tests every workspace with coverage; `clockatoo-tool-docker` runs `docker build --check` |
| `npm run check:release`                             | Runs release-blocking CI checks (server build, self-test, Playwright e2e, and supported Node.js LTS checks)      |
| `npm run build`                                     | Builds every workspace; `clockatoo-tool-docker` builds the image with Docker Compose                             |
| `npm run build -- --workspace clockatoo-app-server` | Builds only the server into `apps/server/build`, without Docker                                                  |
| `npm run selftest`                                  | Runs the self-test against the server build, so build the server first                                           |
| `npm run deploy`                                    | Runs each workspace's `deploy` script                                                                            |
| `npm run deploy:container`                          | Builds and starts the image with Docker Compose                                                                  |
| `npm run clean`                                     | Removes build output                                                                                             |
| `npm run changelog`                                 | Records or releases Nova changelog entries                                                                       |
| `npm run recipes`                                   | Runs the enabled Nova recipes                                                                                    |

### Environment Variables

| Variable                            | Required | Sensitive | Purpose                                                                                                                                                   |
|-------------------------------------|----------|-----------|-----------------------------------------------------------------------------------------------------------------------------------------------------------|
| `ALLOW_INSECURE_HTTP`               | No       | No        | Allows staff password sign-in over plain HTTP from non-localhost origins during first setup (`false` by default)                                          |
| `BACKUP_KEEP_DAYS`                  | No       | No        | Number of nightly database backup copies kept in `/data/backups` (`14` by default)                                                                        |
| `BIND_ADDRESS`                      | No       | No        | `0.0.0.0` (the default) or `127.0.0.1` when a reverse proxy on the same host is the only way in                                                           |
| `CLIENT_IP_HEADER`                  | No       | No        | Forwarded header read only from `TRUSTED_PROXIES`: `x-forwarded-for` (default, read right to left) or `cf-connecting-ip` behind a tunnel                  |
| `CLOCKATOO_IMAGE`                   | No       | No        | The image `compose.yml` runs, `cbnventures/clockatoo:latest` by default                                                                                   |
| `NODE_ENV`, `LOG_LEVEL`, `LOG_TIME` | No       | No        | Nova's standard variables in the generated `.env` files                                                                                                   |
| `PUBLIC_BASE_URL`                   | No       | No        | Fallback origin for generated links and QR posters. Settings → System → Public URL takes precedence. The request origin is used when both are blank.      |
| `PUID`, `PGID`, `TZ`                | No       | No        | The container user and time zone. The generated `compose.yml` defaults them to 1000, 1000, and UTC; a host sets its own values in its deploy Compose file |
| `SEED_FILE`                         | No       | No        | Optional JSON settings seed file read once at first start to fill empty settings without overwriting saved values                                         |
| `TRUSTED_PROXIES`                   | No       | No        | Comma-separated proxy IP or CIDR addresses whose forwarded-IP headers are trusted; empty ignores forwarded headers                                        |

## Workspace Rules

### Workspace Inventory

- **`./` (`clockatoo-project`)** — Project role, freezable policy. Root scripts and repository contract tests.
- **`./apps/docs` (`clockatoo-docs`)** — Docs role, freezable policy. Docusaurus documentation site.
- **`./apps/server` (`clockatoo-app-server`)** — App role, trackable policy. The server, the self-test, and the library adapters.
- **`./packages/docker` (`clockatoo-tool-docker`)** — Tool role, freezable policy. Image packaging from `manifest.json`.

### Versioning and Release Model

Versions follow the strategy in `settings.versionStrategy` of `nova.config.json`, with lock-step versioning across workspaces. Only the trackable server workspace carries released versions; the freezable workspaces stay at the sentinel version.

### Manifest and Configuration Rules

- Change project-owned Docker and Compose settings only in `packages/docker/manifest.json`, then run `nova recipe docker sync-image`.
- GitHub and Docker Hub sync recipes are enabled in `nova.config.json`; run targeted local recipes when you only want local file updates.

### Naming Conventions

<!-- Record repository-specific naming rules that are not already owned by conventions/*.md. Write a user-approved departure as "Exception to conventions/<file>.md:" followed by the rule and the reason. -->

### Do / Don't

**Do:**
- Import `better-sqlite3`, jpeg-js, pdfkit, write-excel-file, and qrcode only inside their adapters in `apps/server/src/lib`, so each one can be replaced in one place.
- Keep dependencies compatible with x86-64 CPUs without AVX (`better-sqlite3` ships an N-API prebuild with zero AVX instructions, and all other runtime dependencies stay pure JavaScript).
- Give every adapter that the app relies on at runtime a self-test check.

**Don't:**
- Add a face, vision, or machine-learning package, or a cloud AI client. The banned-dependencies test fails the check.
- Put deployment-specific values in the repository, such as a company's addresses, subnets, or names. Public defaults stay generic.

## Architecture and Data

### Architecture

- **Server** — One Express process in `apps/server`. The entry point reads the deploy-time settings, builds the app, and listens on the fixed port 22606.
- **Adapters** — `apps/server/src/lib` wraps SQLite (`better-sqlite3`), the JPEG codec, the PDF writer, the Excel writer, and the QR code library.
- **Self-test** — The self-test command runs one check per adapter and prints a report.
- **Image** — Nova's Docker recipe renders the Dockerfile and `compose.yml` from `packages/docker/manifest.json`; s6-overlay supervises the server, and the health check calls `GET /health` on 127.0.0.1.

### Data Flow and Ownership

Clockatoo splits persistent data across two SQLite files so short-lived evidence never leaks into long-term payroll backups:
- `/config/database/records.sqlite` stores people, devices, sessions, offices, office networks, immutable punches, payable time entries, review items, pay periods, staff notice versions and acknowledgments, settings, and the SHA-256 hash-chained `history` table.
- `/data/ephemeral/evidence.sqlite` (`PRAGMA secure_delete = ON`) stores short-lived punch photos, GPS coordinates, accuracy, distances, and client IP addresses, separate from backups.
- `/data/backups` holds nightly database copies and `/data/held` holds preservation copies only while a legal hold is active.
- The self-test writes only to a temporary folder under the operating system's temp directory and removes it.

### Error Strategy

- An invalid deploy-time setting stops startup with a message that names the setting and the allowed values.
- The image adapter throws its own plain messages for refused photos, and the database adapter throws one when SQLite reports no version. Otherwise the adapters pass their library's errors through.
- The self-test turns each check's error into a failed line, keeps running the other checks, and exits with code 1 when any check failed.

## Project Guardrails

### Security, Privacy, and Secrets

- `GET /health` returns the status only, and the `X-Powered-By` header is off.
- Office maps and address search use server-side requests to the configured tile and geocoding providers. See the configuration guide for provider settings.
- The image adapter checks the JPEG structure before decoding, segment by segment the way the decoder reads it, and refuses files over 2 MB, wider or taller than 1,600 pixels, not baseline (such as progressive), with more than one scan, or with anything after the scan except the end marker. It re-encodes every accepted JPEG, which drops EXIF and other hidden data.
- Database files turn off the trusted schema, and app functions accept direct calls only, so SQL stored in a file cannot call them.

### Platform and Domain Rules

#### Docker

- The port is fixed at 22606 with no setting, and the Compose file uses host networking.
- The Compose file sets no resource limits. Host-specific settings, such as `PUID`, `PGID`, and memory or log limits, go in that host's own deploy Compose file.
- Nova's Docker recipe starts the container as root, prepares the mounted folders, and runs the server as `PUID:PGID`; its Dockerfile needs BuildKit.
- The base images are pinned by digest in `packages/docker/manifest.json`, the same images the other Nova-built apps use.
- `/config` and `/data` hold data only. Every script and binary ships in the image, and the app never runs or loads code from these folders, so it still works on a host that removes execute permission from the files there.

#### Node.js

- SQLite comes from `better-sqlite3`, using its N-API prebuild across every supported Node.js LTS line with no experimental warnings.

### Compatibility

- **Node.js** — Every active LTS release in `engines`, checked locally on each one before a release. The image runs the Node.js release pinned in `packages/docker/manifest.json`.
- **CPUs** — x86-64, including CPUs without AVX, and arm64.

## Testing and Verification

### Test Strategy

- Server suites cover the settings, the HTTP app, every adapter with its real library, the self-test logic, and the self-test command in a child process.
- Root suites cover the package script contract, the `.env` format, and banned dependencies.
- Tests write only to unique temporary folders and remove them afterwards.

### Required Verification

Run `npm run check`, build the server, and run `npm run selftest` on each supported Node.js LTS line before publishing. Use a fresh dependency install on each line to match CI. Build the server before running `npm run test:e2e --workspace clockatoo-app-server` with the Playwright browsers installed. Verify the docs and Docker builds from the root.

No workflow runs on pushes or pull requests, so run `npm install` and `npm run check` locally before merging a pull request that changes a `package.json` file.

## Documentation and Ownership

### Documentation Structure

The Docusaurus documentation lives in `apps/docs/` and is published to `clockatoo.cbnventures.io` through Cloudflare Pages. Nova assembles the published site in `build/documentation/`. `README.md` combines Nova-generated sections with project-owned sections. The `read-me` recipes refresh only the `nova-region` blocks. `nova generate must-haves read-me` rewrites the whole file, so copy the project-owned sections back after running it.

### Ownership and Maintenance

- **Generated by Nova** — `Dockerfile`, `compose.yml`, `packages/docker/rootfs/`, `packages/docker/workspace-manifests/`, `packages/docker/build-package.json`, `packages/docker/pnpm-workspace.yaml`, `packages/docker/generated-files.json`, the `.env` files, the ignore and attribute files, the licenses, the README's generated sections, the `nova-*.yml` workflows, the issue templates, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, and `conventions/`.
- **Edited directly** — `apps/docs/`, `apps/server/src/`, `apps/server/eslint.config.mts`, the `package.json` files, `scripts/`, `tests/`, `packages/docker/manifest.json`, `nova.config.json`, the project-owned sections of `README.md`, this file, and `VISION.md`.

## Publishing and Deployment

### Release Process

<!-- Describe only the release steps unique to this repository, without embedding a release number or a mutable tool version. The general release flow lives in conventions/nova.md; commit, tag, push, publish, and deployment remain user decisions. -->

Regenerate the Docker workspace manifests with Nova after a dependency or version change. Check that the generated workflow includes the root dependency policy test and `check:release`, which builds and exercises the server, runs Playwright, and checks Node.js compatibility before publishing. Verify both image architectures and the deployed docs, including the coverage badge at `/badges/coverage.json`.

### CI/CD Workflows

| Workflow file                                                         | Trigger                    | What it does                                                                                                                                                                                         |
|-----------------------------------------------------------------------|----------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `.github/workflows/nova-publish-project.yml`                          | Release, or manual         | Runs root and workspace checks, then publishes `linux/amd64` and `linux/arm64` images to Docker Hub and GHCR and deploys the docs and coverage badge to Cloudflare Pages |
| `.github/workflows/nova-check-sponsor-gated-issues-sponsor-check.yml` | Issues and issue comments  | Applies the sponsor gate to issues                                                                                                                                                                   |
| `.github/workflows/nova-lock-inactive-issues-lock-inactive.yml`       | Weekly schedule, or manual | Locks inactive issues and pull requests                                                                                                                                                              |

### Environments

<!--
| Environment | URL / Identifier | Purpose |
|-------------|------------------|---------|
| Environment | Identifier       | Purpose |
-->

## Additional Project Rules

<!--
Place genuinely repository-specific enforceable rules here under descriptive third-level headings.
Do not create additional second-level sections. Prefer a canonical section above whenever one fits,
move future intentions to VISION.md, and leave historical context to git and the changelog.
-->

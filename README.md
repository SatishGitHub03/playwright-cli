# Playwright OpenCart Automation

This repository contains Playwright Test automation written in TypeScript. The web suite covers OpenCart customer flows; the API suite exercises FakeStore endpoints. Tests use page objects, custom fixtures, tagged suites, and multiple reporters.

## Quick start

### Requirements

- Node.js LTS and npm
- Git
- A reachable web application and API for the suites you intend to run
- Chromium, installed below
- Docker Desktop with Compose, only if using Docker

From the repository root, create local environment configuration, install dependencies, install Chromium, and type-check the project:

```powershell
Copy-Item .env.example .env
npm ci
npx playwright install chromium
npm run typecheck
```

On macOS or Linux, replace the first command with `cp .env.example .env`.

Edit `.env` for your environment before running tests. Do not commit it or place credentials in test source or reports. The test runner does not start the OpenCart application or FakeStore API; those services must be reachable separately.

## Configuration

The main settings are documented in `.env.example`:

- `WEB_APP_URL`: OpenCart-compatible web application URL. The template currently points to `https://awesomeqa.com/ui/`; the fixture fallback is `http://localhost/opencart/upload/`.
- `API_BASE_URL`: FakeStore API base URL.
- Database settings: optional and only needed by tests that connect to a database.
- Credentials and other test values: provide values appropriate for the target environment. Defining a variable in `.env` has no effect unless the test code reads it.

Confirm the URLs and test accounts are valid for your target before running a suite. The current end-to-end web test registers a generated customer; login data files are examples and are not currently wired into a dedicated data-driven login test.

## Framework layout

| Path | Purpose |
| --- | --- |
| `tests/web/` | OpenCart browser tests |
| `tests/api/` | FakeStore API tests using Playwright's `request` fixture |
| `pages/` | Page Object Model classes for web interactions |
| `fixtures/pageFixtures.ts` | Exposes page objects as typed fixtures |
| `api/endpoints/routes.ts` | Shared FakeStore endpoint paths and default base URL |
| `api/schemas/` | JSON schemas used by API response checks |
| `test-data/` | Example JSON, CSV, and Excel data |
| `utils/` | Data readers/generators, helpers, database client, and custom reporter |
| `playwright.config.ts` | Test discovery, browser projects, retries, and reporters |
| `tsconfig.json` | TypeScript compiler options and included files |
| `.github/workflows/playwright.yml` | GitHub Actions workflow |
| `jenkinsfile` | Jenkins pipeline |
| `dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh` | Containerized test execution |
| `.github/agents/`, `.github/skills/` | Copilot custom agents, including the k6 performance subagent, and the test-authoring skill |

The `homePage` fixture navigates to `WEB_APP_URL`. Other page-object fixtures wrap the current Playwright page and do not navigate on their own; request `homePage` when the test needs that initial navigation.

For detailed framework conventions, see [Framework-Step-By-Step.md](./docs/Framework-Step-By-Step.md) and [playwright-mcp-context.md](./playwright-mcp-context.md).

## k6 API performance scripts

Bounded smoke, load, and controlled stress scripts are under `performance/k6/`. They require an
explicitly authorized non-production `K6_BASE_URL`; they have no public/demo or production
fallback and perform only read-only `GET /products` and `GET /products/1` checks. See
[performance/k6/README.md](./performance/k6/README.md) for prerequisites, profiles, and commands.
No k6 test is run by this repository's normal Playwright workflow.

## Run and type-check

Run all TypeScript checks:

```bash
npm run typecheck
```

Run Playwright tests:

```bash
npx playwright test                         # All discovered tests
npx playwright test tests/api/auth.spec.ts  # One spec
npm run test:master                         # Tests tagged @master
npm run test:sanity                          # Tests tagged @sanity
npm run test:regression                      # Tests tagged @regression
npm run test:e2e                             # Tests tagged @e2e
npm run test:api                             # Tests tagged @api
npm run test:web                             # Tests tagged @web
```

For headed or debug runs:

```bash
npm run test:master:headed
npm run test:sanity:debug
```

The active Playwright project is **Chromium only**. GitHub Actions and Jenkins currently offer only that configured browser. Firefox and WebKit are not enabled.

`npm run typecheck` checks included TypeScript files without emitting JavaScript. It does not execute tests or validate runtime browser behavior.

## Reports and artifacts

The configured reporters produce:

- Playwright HTML, JSON, and JUnit reports under `reports/`
- Custom HTML reports under `custom-report/`
- Allure result files under `allure-results/`
- Traces, screenshots, and videos under `test-results/` according to the Playwright config

Open the Playwright HTML report with:

```bash
npx playwright show-report reports
```

Reports may contain test output and diagnostic details; treat them as potentially sensitive. GitHub Actions uploads report artifacts and retains them for 30 days.

## CI

GitHub Actions runs on pushes and pull requests to `master`, and supports manual runs from **Actions → Playwright Tests → Run workflow**. See the [GitHub Actions workflow](./.github/workflows/playwright.yml) and [Jenkins pipeline](./jenkinsfile) for parameters and artifact handling.

Both pipelines install dependencies, run `npm run typecheck`, then run the selected Playwright suite. Their browser selection is currently limited to Chromium.

## Docker

Docker Compose runs the test runner; it does not start the application under test. Create `.env` first, then run from the repository root:

```bash
docker compose build --pull
docker compose run --rm playwright-tests                 # All tests
docker compose run --rm playwright-tests e2e              # @e2e
docker compose run --rm playwright-tests api              # @api
docker compose run --rm playwright-tests web --workers 2  # @web
```

The container sets `CI=1` and mounts report/artifact directories back to the host. The entrypoint supports `all`, `sanity`, `regression`, `web`, `api`, `master`, and `e2e`.

## Current scope notes

- OpenCart login is currently exercised as part of the end-to-end shopping flow; there is no standalone data-driven login spec.
- API tests target FakeStore, not the OpenCart application API.
- JSON, CSV, and Excel login data files are examples; they are not all consumed by current web tests.

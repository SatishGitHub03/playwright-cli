# Playwright TypeScript Test Framework

Playwright tests for OpenCart web flows and FakeStore API endpoints. Tests use TypeScript, Playwright Test, page objects, fixtures, tagged suites, and HTML/JSON/JUnit reports.

## 1. Setup

### Requirements

- Node.js LTS and npm
- Git
- Chromium (installed with Playwright below)
- Docker Desktop with Compose, only if using the Docker workflow

### Install

From the project root:

```powershell
Copy-Item .env.example .env
npm ci
npx playwright install chromium
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`.

Review `.env` and set the web URL, API URL, and any credentials or database settings your tests need. Keep `.env` private; it is excluded from Git and the Docker build context.

## 2. Framework map and usage

| Path | Purpose |
| --- | --- |
| `tests/web/`, `tests/api/` | Playwright test specs. Add tests as `*.spec.ts` and tag test titles (for example, `@web`, `@api`, `@sanity`). |
| `pages/` | Page Object Model classes for OpenCart pages and their interactions. |
| `fixtures/pageFixtures.ts` | Extends Playwright fixtures with page objects and navigates to `WEB_APP_URL`. |
| `api/endpoints/routes.ts` | Shared FakeStore API base URL and endpoint paths. |
| `api/schemas/` | JSON schemas used when validating API responses. |
| `utils/` | Shared helpers, generated test data, JSON/CSV/XLSX reader, optional database client, and custom reporter. |
| `test-data/` | CSV, JSON, and Excel sample data for data-driven tests. |
| `config/` | Reserved for framework configuration modules. |
| `playwright.config.ts` | Test discovery, projects, retries, browser settings, and reporters. |
| `tsconfig.json` | TypeScript compiler options and included source folders. |
| `package.json` / `package-lock.json` | npm scripts and locked dependency versions. Use `npm ci` to install consistently. |
| `.env.example` / `.env` | Environment-variable template and local settings. Do not commit `.env`. |
| `.gitignore` / `.dockerignore` | Exclude local dependencies, secrets, and generated output from Git and Docker builds. |
| `env_setup.bat` | Legacy package-by-package installer; prefer `npm ci` so the lockfile is honored. |
| `prompts/`, `docs/` | Supporting prompts and longer framework guides; not required to run tests. |

The Playwright config currently enables **Chromium only**. It writes the HTML report and JSON/JUnit results under `reports/`; screenshots, videos, traces, and other test output are stored in `test-results/`.

### Run tests locally

```bash
npm run typecheck                         # Type-check all included TypeScript files
npx playwright test                         # All tests
npm run test:master                         # @master
npm run test:sanity                          # @sanity
npm run test:regression                      # @regression
npm run test:e2e                             # @e2e
npm run test:api                             # @api
npm run test:web                             # @web
npx playwright test tests/api/auth.spec.ts  # One spec
npx playwright show-report reports           # Open HTML report
```

`test:master:headed` and `test:sanity:debug` are also available in `package.json`. Tests are selected by tags in their titles. `CI=1` enables retries, one worker, and headless mode.
GitHub Actions and Jenkins run `npm run typecheck` after installing dependencies and before running tests.

## 3. GitHub Actions

The workflow is [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml).

- Automatically runs on pushes and pull requests targeting `master`.
- To start manually, open **Actions → Playwright Tests → Run workflow**.
- Choose a suite (`test:master`, `test:sanity`, `test:regression`, `test:e2e`, `test:api`, or `test:web`), browser, and headed/headless mode. The workflow removes `test:` and filters by the corresponding `@tag`.
- The job checks out the code, installs Node LTS and npm dependencies, installs Playwright browsers, creates `.env` from `.env.example`, then runs the selected tag and project.
- `CI=1` is set for the test step. Report folders are uploaded after the run, including failed runs; artifacts are retained for 30 days.

Only Chromium is enabled in `playwright.config.ts` today. Although the manual workflow lists Firefox and WebKit, select Chromium unless those projects are enabled in the Playwright config. The active reporters are HTML, JSON, and JUnit; the custom reporter and Allure reporter are present but commented out in the config.

## 4. Docker

Docker packages the matching Playwright browser runtime and project dependencies. Compose supplies the environment, source/artifact mounts, and test command.

Create `.env` as described in Setup, then run from the project root:

```bash
docker compose build --pull
docker compose run --rm playwright-tests             # All tests
docker compose run --rm playwright-tests e2e         # @e2e
docker compose run --rm playwright-tests api         # @api
docker compose run --rm playwright-tests web --headed --workers 2
```

How the files work together:

1. `docker-compose.yml` builds the image using `dockerfile`, loads `.env`, sets `CI=1`, and mounts source and report directories.
2. `dockerfile` starts from the Playwright image, installs dependencies with `npm ci`, copies the framework, and sets `docker-entrypoint.sh` as the entrypoint.
3. `docker-entrypoint.sh` maps a suite name such as `e2e` to `npm run test:e2e`; `all` runs `npx playwright test`. Extra arguments are forwarded to Playwright.
4. Reports and test artifacts are written to the host folders `reports/`, `allure-results/`, `allure-report/`, `custom-report/`, and `test-results/`.

The entrypoint currently supports `all`, `sanity`, `regression`, `web`, `api`, `master`, and `e2e`. A `datadriven` npm script is not currently configured. Rebuild after changing dependencies or the Dockerfile. The Compose file expects a local `.env`; do not commit secrets in it.

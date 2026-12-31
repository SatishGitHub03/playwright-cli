---
name: playwright-test-authoring
description: Create or maintain Playwright TypeScript tests, page objects, fixtures, and test data for this OpenCart project. Use when implementing or validating web or API automation.
---

# Playwright test authoring

Follow this workflow when implementing or maintaining automation in this repository.

## 1. Establish scope and inspect existing patterns

- Honor the user's requested scope and constraints. Planning-only, review-only, or no-edit requests do not authorize implementation.
- Inspect the relevant specs, page objects, fixtures, utilities, test data, and configuration before changing code.
- Consult `README.md` and `playwright-mcp-context.md` for project conventions. Prefer existing patterns and the smallest change that meets the request.
- Do not invent application behavior, locators, test accounts, or expected messages. Identify assumptions that need confirmation.

## 2. Choose the existing test architecture

- For browser tests, place specs in `tests/web/` and import `test` and `expect` from `fixtures/pageFixtures.ts`.
- Reuse the existing page objects in `pages/` and their fixtures. Register a new page object in both the `PageFixtures` type and `base.extend` only when one is required.
- Request `homePage` when the test needs the fixture to navigate to `WEB_APP_URL`; other page-object fixtures wrap the current page but do not navigate.
- For API tests, place specs in `tests/api/`, use Playwright's `request` fixture, and reuse `api/endpoints/routes.ts` and existing schemas where appropriate.
- Keep UI and API test setup separate unless the requested scenario explicitly needs both.

## 3. Implement reliable, maintainable tests

- Keep each test independent and assert the user-visible outcome, not just that an action completed.
- Prefer accessible locators (`getByRole`, `getByLabel`) and stable selectors already used by the application.
- Use Playwright auto-waiting and web-first `expect` assertions; avoid fixed sleeps such as `waitForTimeout`.
- Keep page objects focused on page interactions and the repository's established page-state checks. Keep scenario assertions in specs.
- Follow existing test tags and naming patterns. Avoid duplicate logic, unnecessary abstractions, and unrelated edits.
- Store credentials in environment configuration rather than source or committed test data. Use synthetic values for invalid-input cases.
- Before using a data reader, inspect its output shape and validate the data format; do not assume JSON, CSV, and Excel produce identical structures.

## 4. Validate and report

- If permitted, run the narrowest relevant Playwright test command, such as `npx playwright test tests/web/<spec>.spec.ts` or the corresponding API spec.
- Do not run tests when the user forbids execution. Do not install dependencies unless a changed manifest or missing validation tool requires it.
- Report files changed, behavior covered, the exact validation command and actual result, and any unresolved assumptions. Never claim validation that was not performed.

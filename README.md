# Script Assist QA Automation

A small Playwright + TypeScript framework for Sauce Demo UI tests, Restful-Booker API tests, and a second config-selected UI app (TodoMVC). The framework favors independent tests, typed fixtures, reusable page objects, and useful failure artifacts over maximizing test count.

## Requirements and setup

- Node.js 20 or newer (the installed Playwright version requires Node 20+; CI uses Node 20).
- Copy `.env.example` to `.env` and set the demo credentials there. The values in the example are publicly documented demo credentials; replace them if the services change. Never commit `.env`.
- Install and prepare Chromium:

```sh
npm install
npx playwright install chromium
```

On Linux CI, use `npx playwright install --with-deps chromium`.

## Running tests

```sh
npm test                         # Sauce Demo UI and Restful-Booker API
npm run test:ui                  # UI project for APP=saucedemo (default)
npm run test:api                 # API project
npm run test:todomvc             # TodoMVC UI only
npm run test:smoke               # @smoke tests
npm run test:regression          # @regression tests in the selected app
npm run test:repeat              # Four workers, five repetitions
npm run report                   # Open latest HTML report
```

Select the app through the typed app config. For example, the assignment's command works directly once `.env` is configured:

```sh
APP=todomvc npx playwright test
```

On PowerShell, use `npm run test:todomvc` or `npx cross-env APP=todomvc playwright test`. When `APP=todomvc`, only the TodoMVC UI project is registered. With the default `APP=saucedemo`, the Sauce Demo UI and API projects run.

Run a specific Playwright project with `--project=ui` or `--project=api`. Run by role-tagged test using `--grep`: `@standard`, `@locked`, `@performance`, or `@problem`. For example:

```sh
npx playwright test --project=ui --grep @standard
npx playwright test --project=ui --grep @performance
```

Useful quality commands: `npm run lint`, `npm run format:check`, and `npm run typecheck`.

## Design

- `src/config/apps.ts` is the typed registry for app URLs, roles, and tags. `APP` selects the UI app without duplicating the Playwright setup.
- `src/fixtures/test.ts` prepares standard and performance-user storage state once per worker, then creates isolated contexts per test.
- `src/pages/` holds UI page objects. Tests prefer accessible names and test IDs with web-first assertions.
- `src/api/` contains the reusable Booker API client and Zod response schemas. `src/fixtures/api.ts` creates fresh booking data and deletes it during teardown, including when a test fails.
- Playwright defines distinct `ui` and `api` projects. Failures retain traces, screenshots, and videos; the HTML report is written to `playwright-report/`.
- CI runs smoke tests on pull requests and full regression nightly, with reports and failure artifacts uploaded as workflow artifacts.

### Onboarding a third app

1. Add a typed entry in `src/config/apps.ts` with its base URL, roles, and tags; source credentials from environment variables.
2. Add app-specific page objects under `src/pages/<app>/` and focused tests under `tests/ui/`.
3. Extend the app selection/test matching in `playwright.config.ts` so the app gets its own UI selection while the API project remains separate where applicable.
4. Add its environment variables to `.env.example` (without real secrets), README run instructions, and CI environment if required.
5. Add smoke/regression tags and verify the new app selection, report output, and CI artifacts.

## Flaky-test review and reliability

The supplied junior PR review, ranked findings, and corrected independent spec are in [`docs/TRIAGE.md`](docs/TRIAGE.md) and [`tests/triage/triage.spec.ts`](tests/triage/triage.spec.ts). Known `problem_user` image behavior is kept visible as an expected failure in `tests/ui/sauce.problem.spec.ts`.

The required repeated run is `npm run test:repeat`. The first individual UI/API runs and the fixes made afterward are recorded in [`docs/RELIABILITY.md`](docs/RELIABILITY.md). The suites have not yet been rerun after those fixes, and the five-repeat reliability run is still pending.

## AI use

See [`docs/AI_USAGE.md`](docs/AI_USAGE.md) for tools used, an example of weak output caught during work, and the verification limits. Review and understand the code before submission; initial UI/API runs were executed, but the latest fixes are not verified yet.

## Scope and remaining work

The repository contains representative coverage across every assignment area. Dependencies and a lockfile are now present. The initial test run found selector mismatches in the Sauce Demo UI tests and a plain-text error response in the malformed-payload API test; both have been fixed, but the fixes still need verification. Before submission:

1. Run `npm run lint` and `npm run typecheck`.
2. Rerun `npm run test:ui` and `npm run test:api`; fix any remaining failures. The `problem_user` test is intentionally marked as an expected failure.
3. Run `npm run test:repeat` (four workers, five repetitions) and record the actual results in `docs/RELIABILITY.md`.
4. Confirm GitHub Actions secrets are configured for Sauce Demo and Booker (`SAUCEDEMO_USERNAME`, `SAUCEDEMO_PASSWORD`, `SAUCEDEMO_LOCKED_USERNAME`, `SAUCEDEMO_PROBLEM_USERNAME`, `SAUCEDEMO_PERFORMANCE_USERNAME`, `BOOKER_USERNAME`, `BOOKER_PASSWORD`).
5. Push the changes, confirm a successful Actions run, and add its link or a screenshot here before submitting.

Sharding and broader edge-case coverage are left for further time.

## Assignment timing and submission

The invitation email states a deadline of **Monday, 30 November 2026, 11:59 PM IST**, and asks for a GitHub repository link by reply email. The PDF describes the deadline as four working days from receipt; if the received date makes these conflict, confirm the date with the sender. Keep meaningful Git history and make the repository public or grant reviewer access. The email's request to confirm receipt is correspondence, not a repository deliverable.

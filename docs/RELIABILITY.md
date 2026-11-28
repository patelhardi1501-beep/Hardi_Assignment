# Reliability run record

## Initial individual runs

The first captured run was made before the fixes described below:

- `npm run test:ui`: 4 passed and 8 failed; the `problem_user` test was an expected failure. Sauce Demo uses the `data-test` attribute, while Playwright was looking for `data-testid`, so test-id based locators did not find the cart, inventory, and error elements.
- `npm run test:api`: 3 passed and 1 failed. The malformed-payload case returned plain-text `Internal Server Error`; the test then attempted to parse that response as JSON.

The UI project now uses `data-test` for Sauce Demo and `data-testid` for TodoMVC. The API negative case now asserts the rejection and non-empty response text without parsing an assumed JSON error shape. **Neither suite has been rerun after these changes**, so these fixes remain unverified.

## Required repeated run

The four-worker, five-repeat run has **not yet been executed**. Run it after the UI and API suites pass:

```sh
npm run test:repeat
```

After the run, record the date, pass/fail counts, any flaky tests, their root causes, and fixes here. The suite is designed to address isolation and synchronization risks: tests create their own cart state, worker-scoped authentication state is reused without sharing mutable test data, UI readiness is asserted through locators, and API records are created per test and removed in fixture teardown. Do not claim stability until the repeated run and CI results have been reviewed.

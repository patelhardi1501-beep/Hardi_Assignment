# Flaky test investigation and PR review

## Findings ranked by impact

1. **Blocker — the second test depends on mutable module state.** `cartCount` is written by one test and read by another. Playwright gives tests isolated browser contexts, and test ordering/worker scheduling can differ, so the value is not evidence about the second test's cart. Serial mode hides the design flaw without sharing the browser session.
2. **Blocker — the checkout test starts from an unprepared, unauthenticated cart.** It opens `/cart.html` in a fresh test context and never logs in or adds an item. Its price assertion can fail because no cart data exists, regardless of the application behavior under test.
3. **High — a fixed 3-second sleep creates timing-dependent behavior.** Fast runs waste time; slow CI runs can continue before the app is ready. Wait for a user-visible state with a web-first assertion instead.
4. **High — `count()` checks locator cardinality, not the badge value.** The assertion can pass when a badge with incorrect text is present. Assert its text (`'1'`) directly.
5. **High — the second test reads nullable text and compares it to a hard-coded price.** `textContent()` returns `string | null`, and the chosen item is never established. Build the cart in that test and assert the selected item's displayed price.
6. **Medium — positional XPath is brittle.** It binds the test to DOM nesting and the first inventory row. Select the item by its accessible name/test id.
7. **Medium — forced checkout click bypasses actionability checks.** It can mask overlays or a broken UI. Use a normal click and diagnose the obstruction if it fails.
8. **Medium — serial execution reduces throughput and masks coupling.** The tests should each establish their own state and run independently, so parallel execution can expose real isolation defects.

## Review comments

- **[blocker]** Could we create and verify the cart item inside each test? `cartCount` is a module variable, while Playwright isolates each test's page/context. The checkout assertion can therefore reuse a stale value or `undefined` and never proves what is in this test's cart.
- **[blocker]** The checkout case opens the cart directly without logging in or adding an item. Please arrange the cart state in this test and assert the corresponding product/price before checkout; otherwise the result depends on an empty, fresh session.
- **[suggestion]** Please replace the fixed sleep with a web-first assertion such as the inventory heading becoming visible. A fixed delay is both slower on fast runs and insufficient on a slow CI run.
- **[suggestion]** `count()` only checks that a badge element exists. Could you assert `toHaveText('1')` so the test verifies the count itself?
- **[suggestion]** Please prefer the product's accessible name or test id over positional XPath. It will stay readable if the inventory markup or product order changes.
- **[suggestion]** Could we remove `force: true` and let Playwright check whether the checkout button is actionable? Forcing the click can hide a real UI issue.
- **[nit]** `cartCount` does not need to be declared outside the test once each test owns its setup and assertions.

## Corrected spec

The independent corrected examples are in [`tests/triage/triage.spec.ts`](../tests/triage/triage.spec.ts). Each test uses the worker-authenticated fixture, creates its own cart contents, and relies on retryable Playwright assertions instead of shared state or fixed waits.

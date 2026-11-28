# Reliability run record

The required four-worker, five-repeat run has **not yet been executed** in this workspace. Run it after installing dependencies and setting the Sauce Demo environment variables:

```sh
npm run test:repeat
```

The suite is designed to address the main isolation and synchronization risks: tests create their own cart state, worker-scoped authentication state is reused without sharing mutable test data, UI readiness is asserted through locators, and API records are created per test and removed in fixture teardown. Review actual CI output before claiming the suite is stable; record any failing test, root cause, and fix here after the repeated run.

---
name: test-after-code-changes
description: Run the unit tests after code changes, resolve relevant failures, and rerun tests after fixes or refactors.
---

# Test after code changes

Use this skill whenever application code, tests, configuration that affects runtime behavior, or build tooling is changed.

## Required workflow

1. Before editing, identify the existing unit-test command and the tests relevant to the affected behavior.
2. After making code changes, run the unit-test suite with `npm run test`. If more code is changed after that run—including a fix or refactor—run the tests again before finishing.
3. If the change affects a module with enforced coverage, also run `npm run test:coverage` and preserve its thresholds.
4. If tests fail, inspect the failure and fix the underlying implementation or regression. Change a test only when the intended behavior has changed; do not weaken assertions, skip tests, or lower coverage thresholds just to get a passing result.
5. Refactor only when it directly improves the changed code's correctness or maintainability. Rerun the tests after every such refactor.
6. Run other relevant checks, such as `npm run check` or `npm run build`, when changes affect TypeScript, Astro components, or production behavior.
7. In the final summary, state which test and validation commands ran and report any failures honestly. Do not claim tests passed if the final code changes were not tested.

Documentation-only changes do not require unit tests unless they modify tested behavior or documentation tests exist.

# Async UI State and Test Guidance

## Purpose and scope

Prevent asynchronous requests from updating closed or unmounted UI, and keep component tests synchronized with the user-visible result of asynchronous effects. This applies to the node status modal, KYC state, deposit and withdrawal modals, and the trading chart.

## Design

- The node status modal assigns each refresh a request generation. Closing or unmounting invalidates earlier requests, so stale responses cannot update component state.
- `useKyc` accepts an `enabled` flag and ignores responses after the consumer disables or unmounts the hook.
- Deposit and withdrawal modals start KYC and selection effects only while open.
- The trading chart ignores results after unmount or a pair or timeframe change. Only the current request may update the chart or its loading and error states.
- Tests that depend on asynchronous UI updates wait within React Testing Library `act` before asserting or unmounting.
- Terminal page tests use local market data and inactive subscriptions, then wait for the chart to finish loading.

## Risks and dependencies

The changes use React hooks and the existing node, wallet, and KYC services. Network requests already in progress are not cancelled at the transport layer; their late results are ignored by the UI. No financial service, ledger, or authorization behavior changes.

## Validation

Run the full UI suite with `npx vitest run --testTimeout=30000 --reporter=dot`, then `npm run lint` and `npm run build`. The chart regression test resolves an older request after a pair change and checks that the current request remains loading. The full suite passed 174 tests across 47 files with no unhandled errors or React `act` warnings; lint and build passed. Vite reported its existing chunk size warning.

## Rollback and operations

Revert the relevant request lifecycle change to restore the previous behavior. When adding tests around async effects, await the observable completion inside `act` or `waitFor` before the test exits. Network requests already in progress may still finish; the chart discards their results after cleanup.

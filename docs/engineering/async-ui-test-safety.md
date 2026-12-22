# Async UI State and Test Guidance

## Purpose and scope

Prevent asynchronous status requests from updating closed or unmounted UI, and keep component tests synchronized with the user-visible result of asynchronous effects. This applies to the node status modal, KYC state, and deposit and withdrawal modals.

## Design

- The node status modal assigns each refresh a request generation. Closing or unmounting invalidates earlier requests, so stale responses cannot update component state.
- `useKyc` accepts an `enabled` flag and ignores responses after the consumer disables or unmounts the hook.
- Deposit and withdrawal modals start KYC and selection effects only while open.
- Tests that depend on asynchronous UI updates wait within React Testing Library `act` before asserting or unmounting.

## Risks and dependencies

The changes use React hooks and the existing node, wallet, and KYC services. Network requests already in progress are not cancelled at the transport layer; their late results are ignored by the UI. No financial service, ledger, or authorization behavior changes.

## Validation

Run the full UI suite with `npx vitest run --testTimeout=30000 --reporter=dot`, then `npm run lint` and `npm run build`. The change was validated with 173 passing tests and no React `act` warnings or unhandled rejections.

## Rollback and operations

Revert commit `5f6ee81` to restore the previous request handling and test timing. When adding tests around async effects, await the observable completion inside `act` or `waitFor` before the test exits.

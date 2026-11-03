---
description: Enforces strict BDD/TDD testing methodologies, 100% test coverage, and a strict Zero-Mock policy across the OENEXA UI platform.
---

# Frontend Testing Mandatory Rules (Zero-Mock 100% Coverage Mandate)

All code in the **OENEXA UI** (`oenexa-ui`) platform must be designed, implemented, and verified using **TDD (Test-Driven Development)** and **BDD (Behavior-Driven Development)**.

---

## 1. 100% Mandatory Coverage

- **100% Coverage Across ALL Components, Hooks, Contexts & Utilities**: Vitest / React Testing Library must pass with 100% line, function, branch, and statement coverage.
- **Zero Untested Branches**: Every conditional rendering branch, error state, loading skeleton, theme toggle, and language translation must be verified.

---

## 2. Zero-Mock Policy

- **NEVER use dynamic mocking frameworks** for internal business logic.
- **Approved Replacement Patterns**:
  1. **Real In-Memory State & Contexts**: Wrap components in real `LanguageProvider`, `ThemeProvider`, and `AuthProvider` with deterministic test states.
  2. **Deterministic MSW (Mock Service Worker) / Real Network Interceptors**: Match exact HTTP contracts with realistic JSON responses.
  3. **User-Centric Assertions**: Test via real user interactions (keyboard, mouse, touch) using `@testing-library/react` and `@testing-library/user-event`.
  4. **State & DOM Verification**: Assert on real rendered text, accessible roles, and DOM attributes—never on component internal implementation details.

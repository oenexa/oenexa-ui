# Architecture Specification: oenexa-ui

> **Domain:** Platform/Frontend  
> **Status:** APPROVED & ACTIVE  
> **Classification:** Enterprise Architecture Baseline  

## 1. Domain Purpose & Responsibilities
Unified ecosystem frontend web application hosted at app.oenexa.com

## 2. Architectural Boundaries & Invariants
- **Single Responsibility:** oenexa-ui manages exclusively its bounded context.
- **Data Sovereignty:** Exclusively owns its datastore (db_oenexa_ui). Zero cross-service database access.
- **Inter-service Communication:** Strictly via REST/gRPC synchronous APIs or CloudEvents asynchronous message bus.
- **Secret Management:** Dynamically fetched via Vault; zero static credentials.

## 3. Component Architecture & Data Flow
```mermaid
flowchart LR
    Client["Client / API Gateway"] -->|"REST / gRPC"| Service["oenexa-ui"]
    Service -->|"Read/Write"| DB[("Private Datastore")]
    Service -->|"CloudEvents"| Kafka["Kafka / NATS Event Bus"]
```

## Operations, Security & Contributing Baseline

- **Health & Metrics:** `GET /api/health/live`, `GET /api/health/ready`, `GET /metrics` (SLOs: 99.99% uptime, P95 < 50ms, <= 0.01% 5xx).
- **Deployment:** Declarative GitOps reconciliation via ArgoCD (`deploy/base/` and overlays) with signed images and health verification.
- **Security:** mTLS internal transport, TLS 1.3 + AES-256-GCM at rest, dynamic Vault secrets, and confidential reporting to `security@oenexa.com`.
- **Workflow:** Branch as `feat/<ticket>-<slug>` or `fix/<ticket>-<slug>` with Conventional Commits; run repository test suites and PR checks before merge.

## Reading the native block count

Follow getBlockHeight in src/services/oenexaNodeService.ts. The native method returns a block count including genesis. Decimal "42" and hex "0x2a" both mean 42. A transport or RPC exception triggers the alias request. A malformed successful result raises Invalid block height. Never infer a wallet balance, settlement or finality from this value.

For a nonempty native chain, look up index count minus one. Other networks may use different semantics. Display unavailable data explicitly. The native chart still uses demonstration values on failure and must not serve as operational evidence.

Run npm test and npm run build on Node 26. Inspect src/services/oenexaNodeService.test.ts for decimal, hex, overflow and fallback cases. Monitor rejected response counts without logging endpoint credentials. To roll back, revert the service and test change together and recheck a known block on staging.

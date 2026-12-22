# OENEXA Institutional Web UI (`oenexa-ui`)

[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF.svg)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18.svg)](https://vitest.dev/)

**OENEXA UI** (`oenexa-ui`) is the institutional trading, market intelligence, post-quantum wallet, fiat on-ramp, and **Bitget Spot Grid Trading Bots** frontend for the OENEXA ecosystem.

---

## ✨ Key Application Routes

| Route | Feature | Backend Service |
|:---|:---|:---|
| `/` | Institutional Landing & Live Market Overview | `oenexa-market-data-service` |
| `/markets`, `/coins/:symbol` | Multi-Venue Markets & Asset Details | `oenexa-market-data-service` |
| `/trade/:symbol` | Live Spot Trading Terminal (`lightweight-charts`) | `oenexa-trading-service` |
| **`/bots`, `/trading-bots`** | **Bitget Spot Grid Trading Bots Console** (Paper/Demo & Live, Risk Guards, Kill Switch) | `oenexa-exchange-integration-service` (`:8097`) |
| `/buy`, `/pay` | Buy ONXC Fiat On-Ramp (SEPA Instant / Stripe) & Merchant Gateway | `oenexa-pay` (`:8086`) |
| `/wallet`, `/portfolio` | Post-Quantum ML-DSA-65 Wallet & Portfolio | `oenexa-node` (`:8545`) & `oenexa-wallet-service` |
| `/reserves` | Proof of Reserves & Mainnet Registry | `oenexa-node` (`:8545`) |
| `/kyc`, `/security`, `/admin` | Identity Verification, Security Center & Admin Portal | `oenexa-kyc-service`, `oenexa-admin-service` |

---

## 🚀 How to Run Locally

### Prerequisites
- **Node.js `>= 22.0.0`** (Node 24 LTS recommended) and `npm`
- Running backend services from `oenexa-core` (for `/bots`, start `oenexa-exchange-integration-service` on port **`8097`**)

### 1. Install Dependencies
```bash
npm ci
```

### 2. Start Development Server (HMR + API Proxies)
```bash
npm run dev
```
Open **`http://localhost:5173/bots`** to access the **Bitget Spot Grid Trading Bots Console**.

`vite.config.ts` automatically proxies local API requests with zero CORS setup:
- `/api/v1/bots`, `/api/v1/exchanges` → `http://127.0.0.1:8097` (`oenexa-exchange-integration-service`)
- `/api/v1/onramp`, `/api/v1/pay`, `/api/pay`, `/health` → `http://127.0.0.1:8086` (`oenexa-pay`)
- `/rpc`, `/wasm` → `http://127.0.0.1:8545` (`oenexa-node`)

> **Optional Environment Override:** Set `VITE_API_URL=https://api.your-domain.com` in `.env.local` if pointing directly at a remote gateway instead of same-origin proxies.

### 3. Run Tests, Linter & Production Build
```bash
# Run unit & component tests (Vitest)
npm test

# Run Trading Bots Console test specifically
npx vitest run src/pages/TradingBotsPage.test.tsx

# Lint with Oxlint
npm run lint

# Type-check & build production bundle (dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## 🤖 Using the Bitget Spot Grid Trading Bots Console (`/bots`)

1. **Verify Engine Status:** The top readiness strip shows live status from `GET /api/v1/bots/status`:
   - **Bitget API Key (.env):** `CONFIGURED` or `PAPER / DEMO ONLY`
   - **Live Execution Gate:** `FAIL-CLOSED (PAPER)` by default until `BITGET_LIVE_TRADING_ENABLED=true` is enabled on the backend
   - **Emergency Kill Switch:** Halts all running bots immediately with 1 click
2. **Create a Bot in `PAPER / DEMO` Mode First:**
   - Choose a Spot pair (`BTC-USDT`, `ETH-USDT`, `SOL-USDT`, `BNB-USDT`, `XRP-USDT`)
   - Set **Lower Price**, **Upper Price**, **Grid Count (`2–100`)**, **Total Investment (USDT)**, and Risk Guards (**Stop-Loss**, **Take-Profit**, **Max Daily Loss**)
   - Click **Create PAPER Spot Grid Bot** → **Start** → use **Run Tick** (with optional simulated price) to verify buy-low / sell-high fills and realized PnL before switching to live funds.
3. **Never enter Bitget API keys in the browser:** Bitget keys live exclusively in backend `.env` / Vault on `oenexa-exchange-integration-service`.

---

## 🚢 Production Deployment

### 1. Build Static Production Bundle
```bash
npm ci
npm run build
```
Output is generated in `dist/` (`index.html` + hashed `dist/assets/*`).

### 2. Serve Behind Nginx or Caddy (SPA Routing + Reverse Proxy)
All client-side routes (`/bots`, `/trade/*`, `/buy`, `/wallet`) require SPA fallback to `/index.html`, and API paths should be proxied same-origin to backend containers:

#### Caddy Example (`Caddyfile`)
```caddy
app.oenexa.com {
    handle /api/v1/bots/* {
        reverse_proxy oenexa-exchange-integration-service:8097
    }
    handle /api/v1/exchanges/* {
        reverse_proxy oenexa-exchange-integration-service:8097
    }
    handle /api/v1/onramp/* {
        reverse_proxy oenexa-pay:8086
    }
    handle {
        root * /usr/share/nginx/html
        try_files {path} /index.html
        file_server
    }
}
```

#### Docker Deployment
Build and run as a stateless static Nginx container (copying `dist/` into `/usr/share/nginx/html` with `try_files $uri $uri/ /index.html;`) connected to the shared `oenexa-net` Docker network.

### 3. Post-Deploy Verification
```bash
curl -fsSI https://<your-domain>/bots
curl -fsS  https://<your-domain>/api/v1/bots/status
```

---

## Troubleshooting

| Symptom | Cause | Fix |
|:---|:---|:---|
| `/bots` shows `Unable to reach OENEXA Bitget Trading Bot Engine` | `oenexa-exchange-integration-service` not running on `:8097` or reverse proxy missing `/api/v1/bots/*` | Start `:8097` locally (`./gradlew :oenexa-exchange-integration-service:bootRun`) or verify Caddy/Nginx proxy route |
| Creating a `LIVE` bot returns `409 BOT_STATE_BLOCKED` | Safety gate active (expected by default) | Test in `PAPER` mode first; for live trading set `BITGET_API_KEY`, `BITGET_API_SECRET`, `BITGET_PASSPHRASE`, `BITGET_DEMO_MODE=false`, `BITGET_LIVE_TRADING_ENABLED=true` in backend `.env` |
| `401 Unauthorized` on bot actions | Missing JWT session | Sign in at `/login` so `Authorization: Bearer <token>` is attached automatically by `src/utils/api.ts` |

## Documentation
- [Architecture & Operations Baseline](docs/ARCHITECTURE.md)

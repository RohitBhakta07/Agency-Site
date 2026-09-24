# Relay Studio — Productized AI Automation Agency

> **"AI workflows that keep your business moving."**  
> We build and maintain automations for lead handling, customer support, and client onboarding—inside the tools your team already uses.

Relay Studio is a production-ready web application and interactive operational blueprint for an AI automation agency targeting international startups and agencies (5–30 staff).

---

## 🌟 Key Features

1. **Editorial & Trust-Centered Design System:**
   - Bespoke Vanilla CSS tokens inspired by Swiss editorial typography (`Space Grotesk`, `DM Sans`, `JetBrains Mono`).
   - Warm neutral surfaces (`#FAF9F5`), deep charcoal typography (`#121316`), and precision emerald & lime accents (`#0F766E` / `#10B981`).
   - Zero-runtime CSS architecture: fully server-component compatible, with high-contrast accessibility and responsive reflow from 320px to 1440px+.

2. **11 Public Routes:**
   - **`/`**: Homepage featuring value positioning, fit matrix, launch services, delivery process, and integration compatibility.
   - **`/services`**: Full launch service catalogue and planned expansion roadmap.
   - **`/services/lead-intake`**: Dedicated detail page with triggers, boundaries, and acceptance criteria.
   - **`/services/support-triage`**: Dedicated detail page with SLA checks and exception escalation.
   - **`/services/client-onboarding`**: Dedicated detail page with multi-system kickoff orchestration.
   - **`/how-it-works`**: 4-stage engineering lifecycle (Map, Build & Test, Supervised Pilot, Handover & Care).
   - **`/pricing`**: Transparent USD packages ($1,500 Pilot, $4,500 System, $350/mo Care) and unit economics breakdown.
   - **`/contact`**: Structured discovery inquiry form with service pre-selection and calendar booking link.
   - **`/security`**: Detailed engineering security architecture, least-privilege access, and OWASP Top 10 for LLM mitigations.
   - **`/privacy`**: Comprehensive privacy notice and zero-model-training commitment.
   - **`/terms`**: Commercial terms of service governing statements of work and warranties.
   - **`/sitemap.xml` & `/robots.txt`**: Dynamic sitemap generation and preview-safe indexing rules.

3. **Interactive Zero-Model-Spend Workflow Simulator:**
   - Local state machine running 3 realistic scenarios without incurring paid LLM token costs or exposing open endpoints.
   - Explicit safety demonstration: simulates an adversarial refund demand in the support scenario that triggers a deterministic policy exception and escalates to human leadership.

4. **Hardened Ingestion Pipeline (`/api/inquiry`):**
   - 16KB max payload limit to protect against buffer overflow / DoS attacks.
   - Sliding-window IP rate limiter (5 requests / minute).
   - RFC 5322 regex validation and field length boundaries.
   - Hidden honeypot bot trap.
   - Idempotency key deduplication to prevent double submissions.
   - Structured audit logging with PII masking.

5. **Zero Invented Claims Policy:**
   - Zero fake customer logos, fake review ratings, or unverified performance claims.
   - Transparent unit economics detailing internal engineering hour allocations ($35/hr base cost, 37% contribution margin).

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.18+ (tested on Node v20 and v26)
- npm 9+

### Installation & Local Run
```bash
# Navigate to the site workspace
cd agency-site

# Install dependencies
npm install

# Start local development server with Turbopack
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🛠 Available Scripts

- `npm run dev`: Launch development server with Next.js Turbopack.
- `npm run build`: Compile and generate optimized static pages for production.
- `npm run start`: Serve production build locally.
- `npm run typecheck`: Run TypeScript compiler (`tsc --noEmit`) to verify types.
- `npm test`: Run full Vitest unit test suite (validator, rate-limiter, store, content integrity).
- `npm run test:watch`: Run tests in interactive watch mode.

---

## 🛡 Environment Configuration

All credentials are kept server-side. For local development, copy the sample environment:
```bash
cp .env.example .env.local
```

Configurable environment variables:
```bash
# Public Site URL
NEXT_PUBLIC_SITE_URL=https://relaystudio.agency

# Internal notification webhook for owner inquiry alerts (optional)
INQUIRY_NOTIFICATION_WEBHOOK_URL=

# Rate Limiter Configuration (optional)
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=5
```

---

## 📚 Technical Documentation

- [Architecture & Security Blueprint](docs/architecture.md)
- [Pre-Launch Quality & Verification Evidence](docs/release-checks.md)
- [GitHub Actions CI Workflow](.github/workflows/ci.yml)

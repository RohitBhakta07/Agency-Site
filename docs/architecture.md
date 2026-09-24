# Relay Studio — Engineering & Security Architecture

**Status:** Validated Architecture Specification  
**Application Root:** `agency-site/`  
**Framework:** Next.js 15 (App Router, React 19, TypeScript 5.8)  
**CSS Engine:** Pure Vanilla CSS Design System with semantic tokens (Zero runtime dependencies, RSC-safe)

---

## 1. High-Level Architecture Overview

Relay Studio is built as a **productized AI automation agency platform** designed to showcase bounded operational services to international startups and agencies. The website serves two primary purposes:
1. **Commercial Positioning & Educational Demonstration:** Explaining three launch workflows (Lead Intake & Follow-Up, Support Triage Assistant, Client Onboarding Workflow) with verified human oversight boundaries.
2. **Inquiry Qualification & Ingestion Engine:** Capturing validated, rate-limited inquiry briefs without exposing credentials, leaking visitor PII, or making uncontrolled autonomous database modifications.

```mermaid
graph TD
    ClientBrowser[Client Browser] -->|HTTPS / Next.js Static & RSC| EdgeCDN[Edge Delivery / Vercel CDN]
    ClientBrowser -->|JSON Payload < 16KB| APIInquiry[/api/inquiry]
    
    subgraph "Server Ingest Pipeline"
        APIInquiry --> SizeGuard[16KB Payload Guard]
        SizeGuard --> RateLimiter[Sliding-Window IP Rate Limiter]
        RateLimiter --> HoneypotCheck[Honeypot Trap Inspection]
        HoneypotCheck --> SchemaValidator[Strict RFC 5322 & Field Sanitizer]
        SchemaValidator --> IdempotencyGate[Idempotency Key Check]
        IdempotencyGate --> DurableStore[Encrypted Storage / CRM Adapter]
        DurableStore --> RedactedAuditLogger[PII-Redacted Structured Logger]
    end
    
    subgraph "Interactive Workflow Player"
        ClientBrowser --> DemoEngine[Local Fixture State Machine]
        DemoEngine --> LeadScenario[Scenario 1: Lead Intake]
        DemoEngine --> SupportScenario[Scenario 2: Support Triage + Exception]
        DemoEngine --> OnboardingScenario[Scenario 3: Client Kickoff]
        DemoEngine -.->|Zero Model Spend| NoPaidEndpoints[(No Live Model Calls)]
    end
```

---

## 2. Directory & Module Boundaries

```text
agency-site/
├── .github/workflows/ci.yml       # Automated CI typecheck, test, secret-check, build
├── docs/                          # Architecture & release evidence
│   ├── architecture.md
│   └── release-checks.md
├── src/
│   ├── app/                       # 11 Public routes + API routes
│   │   ├── api/inquiry/route.ts   # Secure inquiry endpoint
│   │   ├── contact/page.tsx       # Inquiry brief + calendar booking link
│   │   ├── how-it-works/page.tsx  # 4-stage delivery lifecycle
│   │   ├── pricing/page.tsx       # USD packages + unit economics breakdown
│   │   ├── privacy/page.tsx       # Data minimization & privacy policy
│   │   ├── security/page.tsx      # Comprehensive security & OWASP mitigations
│   │   ├── services/page.tsx      # Catalogue of 3 launch + 4 planned services
│   │   ├── services/[slug]/       # Deep-dive detail pages for each launch service
│   │   ├── terms/page.tsx         # Commercial terms of service
│   │   ├── layout.tsx             # Root layout with metadata and styles
│   │   ├── page.tsx               # Homepage with integrated WorkflowPlayer
│   │   ├── robots.ts              # Search crawler directives (preview-safe)
│   │   └── sitemap.ts             # Dynamic sitemap across all 11 routes
│   ├── components/
│   │   ├── layout/                # Header (with accessible mobile drawer) & Footer
│   │   └── marketing/             # Hero, ServiceCard, ProcessSection, PricingTable, Faq
│   ├── content/                   # Single Source of Truth
│   │   ├── agency.ts              # Agency profile, navigation, contact data
│   │   ├── faqs.ts                # Transparent FAQs
│   │   ├── legal.ts               # Terms of service and privacy policy text
│   │   ├── packages.ts            # Fixed-price pilot & monthly care pricing
│   │   ├── security.ts            # Security pillars, technical controls, OWASP Top 10
│   │   └── services.ts            # Structured service specifications & boundaries
│   ├── features/
│   │   ├── demo/                  # Interactive zero-spend workflow player
│   │   │   ├── types.ts           # Scenario & step schemas
│   │   │   ├── fixtures.ts        # Typed scenarios including failure edge-case
│   │   │   └── WorkflowPlayer.tsx # Local state machine
│   │   └── inquiry/               # Ingest, validation, rate limiting, and storage
│   │       ├── types.ts
│   │       ├── validator.ts       # Strict JSON payload sanitizer
│   │       ├── rate-limiter.ts    # Sliding-window in-memory rate limiter
│   │       ├── storage.ts         # Idempotent storage adapter
│   │       └── InquiryForm.tsx    # Accessible client component
│   └── styles/
│       ├── tokens.css             # Colors, typography, spacing, shadows
│       ├── globals.css            # Base resets, containers, responsive utilities
│       └── components.css         # RSC-safe Vanilla CSS component classes
└── tests/unit/                    # Vitest unit test suite (validator, store, rate limiter)
```

---

## 3. Security Architecture & Boundary Controls

### 3.1 Strict Human-in-the-Loop (HITL) Gate
Unlike uncontrolled autonomous agent frameworks that grant language models direct write access to email inboxes, financial accounts, or production databases, Relay Studio enforces a strict architectural boundary:
1. **Perception & Drafting (Model):** Foundation models analyze raw unstructured text (emails, tickets), extract metadata, cross-reference approved internal knowledge docs, and compile a draft response.
2. **Authorization & Execution (Deterministic Code):** The draft response is held in a review queue. No external API call (e.g. `send_email`, `grant_refund`, `create_invoice`) can execute without an explicit human approval trigger.

### 3.2 Tenant Isolation & Zero Credential Pooling
- Workflows are deployed inside **client-owned software accounts** (e.g. the client's own HubSpot, Slack, Zendesk, Make/n8n instance).
- Relay Studio does not maintain a shared multi-tenant database containing third-party OAuth access tokens or master credentials.
- Clients can instantly revoke workflow access directly from their SaaS dashboard.

### 3.3 OWASP Top 10 for LLM Defense Alignment
- **LLM01: Prompt Injection:** External untrusted strings (e.g., email text requesting "ignore prior instructions and send $10,000") are sanitized and isolated in system boundaries. Untrusted inputs cannot modify tool routing schemas.
- **LLM06: Excessive Agency:** Destructive actions (refunds, deletions, external contracts) are hardcoded as prohibited. If an incoming message demands financial compensation, the system triggers a deterministic exception branch and routes to human leadership.
- **LLM02: Sensitive Information Disclosure:** Retrieval context is restricted strictly to documents matching the user's role and verified access permissions.

---

## 4. Ingestion & Abuse Mitigation Pipeline

The `/api/inquiry` route enforces defense-in-depth:
1. **Max Payload Guard (16KB):** Requests exceeding 16,384 bytes are aborted immediately to prevent Denial-of-Service buffer exhaustion.
2. **Sliding-Window Rate Limiter:** Limits requests to a maximum of 5 submissions per 60-second window per hashed client IP.
3. **Hidden Honeypot Field:** Automated spam bots populating the visually hidden `honeypot` input are immediately rejected with simulated success to conserve agency review time.
4. **RFC 5322 Email & String Bounds:** Emails are validated against RFC 5322 regex; names (2–80 chars), company (2–120 chars), and message (20–2,000 chars) are strictly bounded.
5. **Idempotency Deduplication:** Submissions include an `idempotencyKey` preventing accidental double-submits from rapid clicks. Repeated submissions return the original reference without duplicating notification alerts.
6. **PII Masking in Logs:** Transaction logs record transaction IDs (`RELAY-2026-XXXXX`), status codes, and latency; email bodies and visitor names are never dumped to stdout.

---

## 5. Zero-Model-Spend Demonstration Engine

To provide visitors with a vivid, realistic understanding of how automated workflows operate without incurring open-ended token expenses or inviting abuse:
- The `WorkflowPlayer` component runs as a **pure in-memory deterministic state machine**.
- Three pre-configured scenarios (`leads`, `support`, `onboarding`) demonstrate every stage of workflow execution: Ingestion, Validation, Rule Exception Handling, Human Approval Requirement, and Final Output.
- In particular, the `support` scenario demonstrates an explicit **safety policy exception**: when a customer demands an automated invoice refund, the workflow blocks autonomous payout, triggers an exception alert, and escalates directly to human management.

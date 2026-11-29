# ADDIBA — reconstruction

## Working rules
- Preserve the existing `main` branch and production data.
- Make changes on `reconstruction/addiba-foundation`; merge only after review and tests.
- Do not reset Supabase, delete users, or weaken RLS to make a screen load.
- A page is not considered functional merely because it renders or contains a request form.
- Record test evidence for authentication, authorization, data persistence, error handling, and mobile layout.

## Current baseline (2026-11-29)
- Static HTML/CSS/JavaScript application; no root package manifest was present in the inspected tree.
- Existing feature modules: auth, company, founder, projects, ALTEVA, TURINEX, ZAAMARKET and contact.
- Two overlapping founder interfaces exist: `dashboard.html` and `espace-fondateur.html`. Consolidate only after mapping features and links.
- Supabase is already integrated. Preserve its project and records.
- Service worker caches local assets; cache versioning and offline behavior need explicit regression tests.
- Existing brand and service pages must be mapped to real capabilities before any are labelled production-ready.

## Target architecture
1. Public ADDIBA website and service discovery.
2. Identity and access layer with customer, company member, brand operator and founder roles.
3. Company onboarding with pending approval and server-enforced access.
4. Founder console for companies, brands, projects, people, documents, finance tracking and audit.
5. Isolated brand workspaces for ZAAMARKET, ALTEVA and TURINEX.
6. Shared platform services: validation, notifications, audit events, file storage and subscription entitlements.

## Delivery sequence
- Phase A — inventory routes, modules, database objects, RLS policies and edge functions.
- Phase B — define one canonical founder console and one navigation model.
- Phase C — stabilize authentication, role checks and company approval.
- Phase D — implement and test each advertised service as a working workflow, not a lead form.
- Phase E — security/performance review, browser/mobile regression, backup and deployment.
- Phase F — Hostinger deployment when hosting credentials and configuration are available.

## Verification
Run `node scripts/audit-static.mjs` from the repository root. It checks local HTML asset/page references and duplicate IDs without changing files. It is a baseline check, not a substitute for browser, Supabase RLS, or end-to-end tests.

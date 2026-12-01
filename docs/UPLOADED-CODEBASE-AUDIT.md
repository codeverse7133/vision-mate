# Uploaded Codebase Audit

Source reviewed: `Website Testing Automation Tool (1).zip` (77 archive entries).

## 1. What the uploaded source actually contains

The uploaded archive is a Next.js 16 + React 19 + Payload CMS 4 beta prototype generated for Figma Make. It is not the independent Next.js + NestJS WebPilot monorepo from the earlier implementation.

Evidence found in the source:

- `package.json` names the app `figma-make-app` and depends on `@payloadcms/figma`.
- `src/payload.config.ts` imports `buildFigmaConfig()` and declares `figma: {}`.
- `next.config.ts` reads `FIGMA_PUBLIC_URL`, configures the Figma image loader, and injects Figma-specific environment variables.
- `.figma/make/*`, `figma-image-loader.ts`, `src/lib/make-site-settings.ts`, `src/lib/make-custom-code.tsx`, and the `/.figma/make/[asset]` route are part of the application.
- `src/app/(frontend)/webpilot.tsx` is a roughly 34 KB client component containing the dashboard, modal flows, and internal view switching.
- The navigation labels (Overview, Projects, Test cases, Test runs, Reports, Schedules, Runners) mostly call `setView()` rather than navigating to separate Next.js routes.
- The original public application page is `src/app/(frontend)/page.tsx`; authentication and project creation are modal flows. Payload Admin is separately exposed under `/admin`.
- Payload collections in `src/collections/WebPilot.ts` define Users, Projects, TestCases and TestRuns. They do not provide the runner/job/discovery/test-plan/evidence model present in the Next.js + NestJS implementation.

## 2. Main UI and routing problems

1. **Navigation is state-driven, not URL-driven.** Refreshing or sharing a selected view does not preserve the selected section.
2. **One oversized client component owns too much.** Dashboard metrics, tables, authentication, project forms, runner setup and report dialogs are coupled in `webpilot.tsx`.
3. **Project context is missing from the URL.** Project environments and testing workflows should be scoped beneath `/projects/:projectId`.
4. **Authentication is modal-only.** Login and registration should have stable `/login` and `/register` URLs.
5. **Several sidebar destinations are not real pages.** Schedules, reports and runner navigation can display placeholder copy without representing actual backend state.
6. **The prototype data model and the implemented automation backend do not match.** The Payload prototype stores illustrative TestRuns, while the NestJS implementation uses real execution records, runner jobs and evidence.

## 3. Migration decision for this UI pass

The redesigned source is based on the previously implemented, Figma-independent `webpilot-next-nest` monorepo. It keeps the agreed stack:

- Next.js App Router frontend
- NestJS REST API
- PostgreSQL + TypeORM migrations
- Node.js + Playwright runner
- shared contracts in `packages/shared`

The uploaded Figma prototype is treated as a visual/product reference only. Its Figma Make runtime, Payload CMS backend and illustrative records are not carried into the new application source.

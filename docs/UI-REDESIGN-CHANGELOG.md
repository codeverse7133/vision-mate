# UI Redesign Changelog

## Summary

Replaced the original single-page `setView()` dashboard pattern with route-based Next.js App Router pages in the Figma-independent Next.js + NestJS codebase.

## Changes

- Added `AppShell` with URL-aware active navigation, workspace identity, API connection state, global project search, sign-out and responsive mobile drawer.
- Reworked dashboard to show actual project, test case and execution data; no illustrative run history or hard-coded pass rates.
- Added Projects list and dedicated `/projects/new` creation route.
- Added project detail route and shared project context tabs.
- Reworked Environment and Runner pages to use the shared workspace shell and visual system.
- Added project-scoped global browsers for Test Cases, Test Runs and Reports.
- Added explicit Schedule placeholder and read-only Settings page where the API has no mutation endpoints.
- Replaced global styles with a consistent responsive design system inspired by the uploaded prototype's neutral/mint visual language.
- Added audit and route documentation.

## Verification

Static source checks are performed when packaging. Dependency-aware TypeScript checking, Next production build, API integration and browser-based route walkthrough still need to be run in the user's Windows environment because dependencies and the PostgreSQL service are not available in the packaging environment.

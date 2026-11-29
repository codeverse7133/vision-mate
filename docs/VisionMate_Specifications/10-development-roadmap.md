# 10. Development Roadmap

## Delivery strategy
Android-first implementation with iOS-compatible architecture. Deliver vertical slices so users can test accessible workflows early.

## Sprint 0 – Foundation (Week 1)
- Confirm product decisions and provider constraints.
- Create monorepo.
- Add lint, format, typecheck and test tooling.
- Configure Docker Compose for PostgreSQL and Redis.
- Establish CI.

## Sprint 1 – Accessible shell and backend base (Weeks 2–3)
- React Native app shell.
- Navigation and accessibility primitives.
- NestJS modules and health endpoint.
- PostgreSQL migrations.
- Auth and user profile.
- Accessibility settings API and mobile settings.

## Sprint 2 – Media and Smart Reader (Weeks 4–6)
- Camera/photo selection.
- Private media upload.
- MIME/signature/size validation.
- OCR provider adapter and mock provider.
- Reader task API.
- Text result and TTS playback.
- Reader unit/integration tests.

## Sprint 3 – Object and Scene (Weeks 7–9)
- Object provider adapter.
- Scene provider adapter.
- Captured-image Q&A.
- Normalized result contracts.
- Confidence and safety rules.
- Rate limits and idempotency.

## Sprint 4 – Voice and history (Weeks 10–11)
- Speech input adapter.
- Voice command intent routing.
- Interruptible TTS.
- Accessible history and deletion.
- Typed fallback.

## Sprint 5 – Admin and hardening (Weeks 12–13)
- Next.js admin login/roles.
- Provider configuration and health.
- Aggregate metrics.
- Security and privacy review.
- Observability and cost controls.

## Sprint 6 – User validation and release (Weeks 14–16)
- TalkBack/VoiceOver testing.
- Blind and low-vision user testing.
- AI benchmark run.
- Performance and failure testing.
- Fixes and release candidate.
- Deployment and user documentation.

## Phase 2
- Indoor map data model and accessible POIs.
- Outdoor route information integration.
- Human assistance workflow.
- Only later investigate safety-critical navigation with specialist orientation-and-mobility input.

## Definition of Done
- Requirements linked to tests.
- Code reviewed and typechecked.
- Unit/integration tests pass.
- Accessibility behavior checked.
- Errors and loading states are usable.
- No secrets or sensitive media in logs.
- Migration and rollback plan documented.
- User-facing limitations are clear.

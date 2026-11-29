# VisionMate – Specification Package

Version: 1.0  
Status: Baseline for MVP planning  
Date: 2026-11-26

## Product definition
VisionMate is a software-first, AI-assisted accessibility application for blind and low-vision users. The MVP helps users read printed text, identify common objects in captured images, understand scenes, and interact through accessible voice and visual interfaces.

## Baseline decisions
- Mobile: React Native + TypeScript (Android-first delivery, iOS-compatible architecture)
- Backend: NestJS + TypeScript
- Admin: Next.js
- Database: PostgreSQL
- Queue/cache: Redis + BullMQ
- Storage: private object storage abstraction; local filesystem for development only
- AI: provider adapters for OCR, vision-language, object detection, speech-to-text and text-to-speech
- Languages: Vietnamese and English
- MVP modules: Smart Reader, Object Assistant, Scene Understanding, Voice Assistant, Accessibility Center
- Phase 2: indoor/outdoor navigation; not part of MVP safety claims

## Document index
1. `01-product-brief-and-scope.md`
2. `02-srs.md`
3. `03-use-cases-and-user-stories.md`
4. `04-architecture.md`
5. `05-data-model-and-erd.md`
6. `06-api-specification.md`
7. `07-accessibility-and-ux-specification.md`
8. `08-ai-provider-and-safety-specification.md`
9. `09-test-and-evaluation-plan.md`
10. `10-development-roadmap.md`
11. `11-traceability-matrix.md`
12. `12-open-decisions-and-assumptions.md`

## Important safety boundary
VisionMate is an information-access assistant, not a certified mobility aid, medical device, or emergency service. It must not tell a user that a road is safe to cross, independently prescribe medication, or present uncertain AI output as verified fact. Users must be encouraged to continue using established mobility aids and techniques.

## Baseline caveat
Performance targets in these documents are proposed acceptance targets. They are not claims of achieved model accuracy. They must be validated against representative Vietnamese and English test data and with blind and low-vision participants.

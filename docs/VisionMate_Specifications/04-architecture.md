# 4. System Architecture

## 4.1 Architecture style
Modular monolith backend with provider adapters and asynchronous task processing. Mobile client performs local UI/accessibility and optional on-device operations. Avoid microservices for MVP.

## 4.2 Logical components
### Mobile (React Native)
- App shell/navigation
- Authentication/session
- Accessibility preferences
- Camera/media capture
- OCR/vision task clients
- Voice input/output
- Local cache and task state
- Screen-reader and magnification support

### Backend (NestJS)
- AuthModule
- UsersModule
- AccessibilityModule
- MediaModule
- ReaderModule
- VisionModule
- AssistantModule
- SpeechModule
- HistoryModule
- FeedbackModule
- AdminModule
- ProviderRegistryModule
- JobsModule

### Infrastructure
- PostgreSQL: users, settings, tasks, history metadata and feedback
- Redis/BullMQ: async processing and rate limiting
- Private object storage: image objects
- Observability: structured logs, metrics and tracing

## 4.3 Processing strategy
- Local: camera capture, UI state, accessibility settings, speech playback, optional offline OCR/TTS if device support is validated.
- Cloud: advanced scene description and visual Q&A where consented.
- Backend owns authorization, task state, provider selection, rate limits and audit events.
- Do not send media to a provider until the user has initiated a feature that requires it.

## 4.4 Suggested repository structure
visionmate/
  apps/
    mobile/
    api/
    admin/
  packages/
    contracts/
    config/
    accessibility-test-fixtures/
  docs/
  infra/
    docker/
  scripts/

## 4.5 Backend module structure
apps/api/src/
  modules/
    auth/
    users/
    accessibility/
    media/
    reader/
    vision/
    assistant/
    speech/
    history/
    feedback/
    admin/
  common/
    guards/
    decorators/
    filters/
    interceptors/
    pipes/
  providers/
    ocr/
    vision/
    speech-to-text/
    text-to-speech/
  jobs/
  database/
    migrations/
    entities/

## 4.6 Reliability
- Provider calls use timeout, bounded retries and circuit-breaker behavior.
- Do not retry non-idempotent operations without idempotency keys.
- Persist task state: queued, processing, completed, failed, cancelled.
- Use correlation IDs across mobile, API, queue and provider.
- Provide user-readable failure reasons without exposing provider secrets.

## 4.7 Security boundaries
- TLS in transit.
- Private storage with short-lived signed URLs or backend streaming.
- Ownership checks at service/repository layer.
- Admin least privilege.
- Secrets in environment/secret manager, never source control.
- No raw media or sensitive OCR text in logs.
- Rate limits by account and IP/device signals.

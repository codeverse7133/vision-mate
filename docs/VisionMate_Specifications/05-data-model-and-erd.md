# 5. Data Model and ERD

## 5.1 Entities
### users
- id UUID PK
- email VARCHAR nullable/unique where email auth enabled
- password_hash VARCHAR nullable
- display_name VARCHAR nullable
- preferred_language VARCHAR(5) default 'vi'
- status enum: active, suspended, pending
- created_at, updated_at, deleted_at

### accessibility_settings
- id UUID PK
- user_id UUID FK unique
- interaction_mode enum: audio_first, visual_first, mixed
- font_scale NUMERIC
- contrast_mode enum: system, high, dark, light
- speech_rate NUMERIC
- audio_feedback BOOLEAN
- preferred_language VARCHAR(5)
- updated_at

### media_assets
- id UUID PK
- owner_id UUID FK
- storage_key VARCHAR
- mime_type VARCHAR
- size_bytes BIGINT
- width INTEGER nullable
- height INTEGER nullable
- sha256 VARCHAR
- status enum: active, deletion_pending, deleted, expired
- expires_at TIMESTAMPTZ
- created_at

### assistant_sessions
- id UUID PK
- owner_id UUID FK
- title VARCHAR nullable
- created_at, updated_at

### assistant_messages
- id UUID PK
- session_id UUID FK
- role enum: user, assistant, system
- content TEXT
- media_asset_id UUID FK nullable
- message_type enum: text, image_request, task_result
- created_at

### ai_tasks
- id UUID PK
- owner_id UUID FK
- session_id UUID FK nullable
- message_id UUID FK nullable
- media_asset_id UUID FK nullable
- task_type enum: ocr, object_detection, scene_description, visual_question, stt, tts
- status enum: queued, processing, completed, failed, cancelled
- provider_key VARCHAR
- idempotency_key VARCHAR nullable
- error_code VARCHAR nullable
- created_at, started_at, completed_at

### ai_task_results
- id UUID PK
- task_id UUID FK unique
- result_json JSONB
- provider_confidence NUMERIC nullable
- confidence_semantics VARCHAR nullable
- created_at

### user_feedback
- id UUID PK
- owner_id UUID FK
- task_id UUID FK
- rating SMALLINT
- category VARCHAR nullable
- comment TEXT nullable
- created_at

### admin_audit_events
- id UUID PK
- actor_id UUID FK
- action VARCHAR
- target_type VARCHAR
- target_id UUID nullable
- metadata JSONB
- created_at

## 5.2 Relationships
- One user has one accessibility settings record.
- One user owns many media assets, sessions, tasks and feedback records.
- One session has many messages.
- A message may reference one media asset and one or more AI tasks.
- One AI task has at most one normalized result record; raw provider payloads should not be stored unless strictly needed.
- Admin audit events record privileged configuration changes.

## 5.3 Indexes and constraints
- Unique normalized email where applicable.
- Index all owner_id + created_at access patterns.
- Index task status + created_at for queue monitoring.
- Unique idempotency key scoped by owner and operation.
- Check rating within agreed range.
- Check font_scale and speech_rate against supported bounds.
- Foreign keys must enforce referential integrity.
- Use soft deletion only where product/legal retention needs require it; media deletion must still remove object bytes.

## 5.4 Data retention
Default recommendation:
- Temporary upload: delete after task completion plus short configurable grace period unless user saves it.
- History metadata: user-controlled, with clear delete-all operation.
- Raw audio: do not persist by default.
- Logs: no raw media, tokens or OCR content.
- Backups: document expiry and deletion limitations.

## 5.5 ERD
```mermaid
erDiagram
  USERS ||--|| ACCESSIBILITY_SETTINGS : configures
  USERS ||--o{ MEDIA_ASSETS : owns
  USERS ||--o{ ASSISTANT_SESSIONS : creates
  USERS ||--o{ AI_TASKS : requests
  USERS ||--o{ USER_FEEDBACK : submits
  ASSISTANT_SESSIONS ||--o{ ASSISTANT_MESSAGES : contains
  ASSISTANT_MESSAGES ||--o{ AI_TASKS : triggers
  MEDIA_ASSETS ||--o{ AI_TASKS : processes
  AI_TASKS ||--o| AI_TASK_RESULTS : returns
  AI_TASKS ||--o{ USER_FEEDBACK : receives
  USERS ||--o{ ADMIN_AUDIT_EVENTS : acts
```

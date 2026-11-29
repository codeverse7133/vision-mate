# 6. API Specification

Base path: `/api/v1`  
Format: JSON  
Authentication: secure session cookie preferred for mobile/web where practical, or short-lived bearer access token with refresh-token rotation. Select one consistent session design during implementation. Never return refresh tokens in JSON if using HttpOnly cookie sessions.

## 6.1 Common response
Success:
{
  "data": {},
  "meta": { "requestId": "uuid" }
}

Error:
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed.",
    "details": []
  },
  "meta": { "requestId": "uuid" }
}

## 6.2 Authentication
- POST `/auth/register`
- POST `/auth/login`
- POST `/auth/refresh`
- POST `/auth/logout`
- GET `/auth/me`

## 6.3 Profile and accessibility
- GET `/users/me`
- PATCH `/users/me`
- GET `/accessibility/settings`
- PATCH `/accessibility/settings`

PATCH settings example:
{
  "interactionMode": "audio_first",
  "preferredLanguage": "vi",
  "fontScale": 1.4,
  "contrastMode": "high",
  "speechRate": 1.0,
  "audioFeedback": true
}

## 6.4 Media
- POST `/media` – multipart upload; returns mediaId and processing metadata.
- GET `/media/:id` – metadata only, owner-scoped.
- DELETE `/media/:id` – delete owned media and associated bytes.

Constraints:
- Allow only configured image MIME types; validate actual file signature, not only extension.
- Set max upload size and pixel dimensions.
- Strip EXIF/location metadata unless explicitly required.
- Reject malformed and decompression-bomb images.
- Store privately.

## 6.5 Reader
- POST `/reader/scan`
Request:
{
  "mediaId": "uuid",
  "language": "vi",
  "mode": "document"
}
Response:
{
  "data": {
    "taskId": "uuid",
    "status": "queued"
  }
}

- GET `/reader/tasks/:taskId`
Completed data:
{
  "data": {
    "taskId": "uuid",
    "status": "completed",
    "text": "Extracted text...",
    "language": "vi",
    "blocks": [],
    "uncertainSegments": []
  }
}

## 6.6 Vision
- POST `/vision/objects`
Request: `{ "mediaId": "uuid" }`
- POST `/vision/describe`
Request: `{ "mediaId": "uuid", "detail": "concise" }`
- POST `/vision/questions`
Request: `{ "mediaId": "uuid", "question": "What objects are visible?" }`

Responses must include task status, structured content, provider/model metadata where safe, and uncertainty flags. Bounding boxes use normalized coordinates 0..1 and must declare coordinate origin.

## 6.7 Speech
- POST `/speech/transcriptions` – accepts supported audio or provider-supported live transcription request.
- POST `/speech/syntheses` – accepts text, language and voice preferences.
- GET `/speech/tasks/:taskId`

## 6.8 Assistant and history
- POST `/assistant/messages`
- GET `/assistant/sessions`
- GET `/assistant/sessions/:id`
- DELETE `/assistant/sessions/:id`
- GET `/history`
- DELETE `/history/:id`
- DELETE `/history`

## 6.9 Feedback and admin
- POST `/feedback`
- GET `/admin/health`
- GET `/admin/metrics/usage`
- GET `/admin/providers`
- PATCH `/admin/providers/:key`

## 6.10 HTTP status codes
- 200 successful read/update
- 201 created
- 202 accepted asynchronous task
- 400 validation error
- 401 unauthenticated
- 403 unauthorized
- 404 not found or ownership-safe response
- 409 idempotency/state conflict
- 413 payload too large
- 415 unsupported media type
- 429 rate limited
- 502 provider failure
- 503 service unavailable

## 6.11 API security
- Validate DTOs and reject unknown fields.
- Apply authentication and owner authorization.
- Rate-limit expensive AI operations.
- Require idempotency keys for task-creation endpoints.
- Avoid leaking provider error bodies.
- Use pagination for history.
- Document request size, timeout and retry behavior.

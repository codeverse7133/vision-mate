# 2. Software Requirements Specification (SRS)

Version 1.0 – MVP baseline

## 2.1 Purpose
Specify functional and non-functional requirements for VisionMate MVP. Requirement IDs are stable and used by API, implementation and test traceability.

## 2.2 System context
The mobile client captures images and audio with user permission, performs supported local operations, and calls the backend for cloud AI tasks. The backend authenticates users, validates requests, orchestrates AI provider adapters, stores task metadata and returns structured results. The Next.js admin interface manages operational configuration and service health.

## 2.3 Functional requirements

### Identity and profile
- FR-AUTH-001: The system shall allow a user to register using a supported authentication method.
- FR-AUTH-002: The system shall allow a user to log in and log out.
- FR-AUTH-003: The system shall revoke the active session on logout.
- FR-USER-001: The user shall be able to view and update their profile.
- FR-ACC-001: The user shall be able to select and customize accessibility preferences.
- FR-ACC-002: The system shall not force users into a fixed blind/low-vision profile.
- FR-ACC-003: Preferences shall include language, font scale, contrast preference, speech rate, audio feedback and preferred interaction mode.

### Media capture
- FR-MEDIA-001: The mobile application shall request camera permission only when a camera feature is invoked.
- FR-MEDIA-002: The user shall be able to capture or select an image for an explicit task.
- FR-MEDIA-003: The client shall validate supported image type and size before upload.
- FR-MEDIA-004: The client shall provide accessible capture guidance and announce camera/upload state.
- FR-MEDIA-005: The user shall be able to cancel a capture or upload.
- FR-MEDIA-006: The backend shall store media privately and associate it with its owner.
- FR-MEDIA-007: The system shall enforce configured media retention and deletion policies.

### Smart Reader
- FR-READ-001: The user shall be able to submit an image for OCR.
- FR-READ-002: The user shall be able to specify a language hint (Vietnamese, English or automatic where supported).
- FR-READ-003: The system shall return extracted text, detected language where available, task status and uncertainty metadata.
- FR-READ-004: The user shall be able to listen to extracted text using TTS.
- FR-READ-005: The user shall be able to pause, resume, stop and repeat speech.
- FR-READ-006: The system shall preserve raw OCR text separately from any AI-generated summary.
- FR-READ-007: The system shall identify low-confidence or unreadable sections where provider output permits.

### Object Assistant
- FR-OBJ-001: The user shall be able to request recognition of objects in a captured image.
- FR-OBJ-002: The system shall return detected labels and image-relative bounding boxes when supported.
- FR-OBJ-003: The system shall not state a physical distance unless a validated depth source supports it.
- FR-OBJ-004: The user shall be able to ask for a named object in the captured image.
- FR-OBJ-005: The system shall communicate uncertainty and avoid fabricating absent objects.

### Scene Understanding
- FR-SCENE-001: The user shall be able to request a concise description of a captured image.
- FR-SCENE-002: The user shall be able to ask follow-up questions about the same image.
- FR-SCENE-003: The system shall distinguish observed/extracted evidence from model interpretation.
- FR-SCENE-004: The system shall not claim that a route is clear or that an environment is safe for movement based only on image understanding.

### Voice Assistant
- FR-VOICE-001: The user shall be able to invoke supported actions using voice input.
- FR-VOICE-002: The system shall announce listening, processing, success and error states accessibly.
- FR-VOICE-003: The user shall be able to interrupt or stop speech output.
- FR-VOICE-004: The system shall provide typed alternatives to voice commands.
- FR-VOICE-005: The system shall handle unsupported or low-confidence speech with a clarification prompt.

### History and feedback
- FR-HIST-001: The user shall be able to view their own task history.
- FR-HIST-002: The user shall be able to delete an individual history item.
- FR-HIST-003: The user shall be able to clear their history.
- FR-HIST-004: The system shall not expose one user's history or media to another user.
- FR-FEED-001: The user shall be able to submit optional task feedback.
- FR-FEED-002: Feedback shall not require disclosure of sensitive image content.

### Administration
- FR-ADMIN-001: Authorized administrators shall be able to view service health and aggregate usage metrics.
- FR-ADMIN-002: Authorized administrators shall be able to configure enabled AI providers and safe operational limits.
- FR-ADMIN-003: Admin access to user images and conversation content shall be denied by default and separately audited if exceptional support access is ever introduced.

## 2.4 Non-functional requirements
- NFR-ACC-001: All core tasks shall be operable with Android TalkBack and iOS VoiceOver.
- NFR-ACC-002: Interactive targets shall meet platform-recommended minimum touch sizes; use 44x44 pt iOS and 48x48 dp Android as design baselines.
- NFR-ACC-003: Status shall not be conveyed by color alone.
- NFR-ACC-004: Text scaling, contrast and reduced-motion settings shall be respected where supported.
- NFR-PERF-001: Define and measure p50/p95 latency per task; initial target p95 under 8 seconds for cloud OCR under agreed test conditions.
- NFR-PERF-002: UI shall remain responsive while AI tasks run.
- NFR-REL-001: Provider timeout, rate-limit and unavailable states shall be handled with a retry or fallback path.
- NFR-SEC-001: All network traffic shall use TLS.
- NFR-SEC-002: Private media shall not be publicly addressable.
- NFR-SEC-003: Authorization shall enforce user ownership on every media, task, message and history operation.
- NFR-PRIV-001: Collect only data required for the requested feature.
- NFR-PRIV-002: Provide understandable retention and deletion controls.
- NFR-PRIV-003: Do not use private user media for model training unless a separate explicit, informed opt-in exists.
- NFR-I18N-001: User-facing content shall support Vietnamese and English.
- NFR-MAINT-001: AI vendors shall be replaceable through adapter interfaces.
- NFR-OBS-001: Logs shall use correlation IDs and must not contain raw images, access tokens or sensitive OCR text.

## 2.5 Business rules
- BR-001: AI output is assistive information, not a guarantee of correctness.
- BR-002: Critical medicine text must be presented as extracted text with uncertainty; no dosing recommendation.
- BR-003: No road-crossing or collision-safety claims.
- BR-004: The user must explicitly initiate capture/upload.
- BR-005: User-owned data is accessible only to the owner and narrowly authorized services.
- BR-006: Deletion must cover database metadata and associated stored media, subject to documented backup expiry.
- BR-007: A provider's confidence score is not assumed calibrated; it must be calibrated or labelled as provider-reported.

## 2.6 Constraints
- Initial release is smartphone-only.
- Navigation is outside MVP.
- Third-party AI availability, pricing, data processing and regional support must be checked before provider selection.
- Local/offline capabilities vary by device and OS.

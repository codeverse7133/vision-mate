# 3. Use Cases and User Stories

## 3.1 Actors
- Blind user
- Low-vision user
- Authenticated user
- System administrator
- External OCR provider
- External vision provider
- External speech provider

## 3.2 Core use cases

### UC-01: Read printed text
Precondition: User has granted camera/photo permission or selected an image.
Main flow:
1. User selects Read Text.
2. App announces capture instructions.
3. User captures/selects an image.
4. App checks image format, size and basic quality.
5. User confirms upload if cloud processing is required.
6. Backend creates OCR task.
7. OCR adapter extracts text.
8. Backend returns text and uncertainty metadata.
9. App displays accessible text and offers speech playback.
Alternate flows: unreadable image; no network; provider timeout; unsupported language; user cancels.
Postcondition: Result is available to the user and saved only according to history/retention preferences.

### UC-02: Identify objects
1. User selects Object Assistant.
2. User captures/selects an image.
3. System runs object recognition.
4. System returns labels and optional image-relative positions.
5. App speaks a concise result.
6. User may ask a follow-up question.
Alternate: no confident detections; provider unavailable; unsupported image.

### UC-03: Describe a scene
1. User captures/selects an image.
2. User requests a scene description.
3. Backend invokes vision provider.
4. Safety/output layer checks response format and prohibited claims.
5. App presents concise audio and accessible text.
6. User asks a follow-up about the same image.
Alternate: insufficient image quality; model uncertainty; sensitive content; timeout.

### UC-04: Configure accessibility
1. User opens Accessibility Settings.
2. App announces each setting and current value.
3. User changes interaction mode, text scale, contrast, speech rate or language.
4. App applies settings immediately where possible.
5. Settings are persisted to the user's profile.

### UC-05: Delete history item
1. User selects a history item.
2. App announces what will be deleted.
3. User confirms.
4. Backend verifies ownership.
5. Backend deletes metadata and schedules/deletes associated media.
6. App confirms completion.

## 3.3 User stories
- US-001 As a blind user, I want every core control to have a meaningful screen-reader label so I can operate the app without sight.
- US-002 As a low-vision user, I want to enlarge text and adjust contrast so I can read results comfortably.
- US-003 As a user, I want to scan a document and hear it read aloud.
- US-004 As a user, I want the app to tell me when text is uncertain rather than guessing.
- US-005 As a user, I want to identify common objects in a captured image.
- US-006 As a user, I want a concise description of a scene.
- US-007 As a user, I want to ask follow-up questions about the same image.
- US-008 As a user, I want to stop speech immediately.
- US-009 As a user, I want to delete my history and media.
- US-010 As a user, I want basic typed interaction when voice input is unavailable.
- US-011 As a user, I want to know when the camera or microphone is active.
- US-012 As an administrator, I want aggregate service metrics without routinely viewing private user content.

## 3.4 Acceptance criteria examples

### US-001
- Given TalkBack/VoiceOver is enabled, when the user traverses the home screen, every actionable control announces a meaningful name, role and state.
- Focus order follows the visual/logical order.
- No core action requires a gesture that is unavailable to the screen reader.

### US-003
- Given a supported image containing legible printed text, when the user submits it, the app returns extracted text or a clear failure state.
- The user can play, pause, resume, stop and repeat the result.
- Raw OCR output remains distinguishable from generated summaries.

### US-004
- Given a low-quality or ambiguous image, the app communicates uncertainty and requests another capture or manual confirmation.
- It does not fill missing critical text with generated guesses.

### US-009
- Given a history item owned by the user, when deletion is confirmed, the item becomes inaccessible through the API and associated media deletion is completed or reported as pending according to the retention policy.
- Attempts to delete another user's item return a non-disclosing not-found/forbidden response according to API policy.

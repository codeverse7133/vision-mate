# 7. Accessibility and UX Specification

## 7.1 Design principles
- Accessibility is a core product requirement, not a theme.
- Audio-first does not mean audio-only: provide accessible text alternatives.
- Visual-first does not mean visual-only: allow speech support.
- Let users customize rather than infer disability from profile.
- Keep tasks short, predictable and interruptible.

## 7.2 Blind-user requirements
- Every interactive element has accessible name, role, state and hint where needed.
- Focus order is logical and stable.
- Dynamic results are announced without unexpectedly stealing focus.
- Camera and microphone states are announced.
- All core actions are possible with TalkBack/VoiceOver.
- Provide typed input alternatives.
- Speech can be stopped immediately.
- Avoid gesture-only controls.
- Do not use spatial audio as the only way to communicate critical information.

## 7.3 Low-vision requirements
- Adjustable text scale without clipping.
- High contrast themes and user-controlled contrast.
- No color-only status indicators.
- Large touch targets.
- Avoid dense layouts and low-contrast placeholder text.
- Support OS magnification and text settings.
- Do not force full-screen camera preview as the only interaction surface.

## 7.4 Voice design
- Short default response; user can request more detail.
- Explicit listening, processing and speaking states.
- Barge-in/stop behavior.
- Confirm destructive actions.
- Ask a concise clarification when speech confidence is insufficient.
- Avoid speaking raw JSON or technical errors.
- Support Vietnamese diacritics and natural punctuation pauses.

## 7.5 Core screen flows
Home:
- Read text
- Identify object
- Describe image
- Ask about image
- History
- Accessibility settings

Reader:
- Capture/select image
- Capture guidance
- Processing state
- Extracted text
- Play/pause/stop/repeat
- Delete/save controls

Vision:
- Capture/select image
- Select task
- Result summary
- Follow-up question
- Uncertainty notice

## 7.6 Accessibility QA
Test with:
- Android TalkBack on at least one low/mid-range device.
- iOS VoiceOver on a supported iPhone.
- OS text scaling and display zoom.
- High contrast and dark/light modes.
- Switch control/keyboard where applicable.
- Users with blindness and low vision.
- Poor lighting, glare and shaky capture conditions.

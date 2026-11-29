# 1. Product Brief and Scope

## 1.1 Vision
Help blind and low-vision people access visual information and complete selected everyday information tasks more independently using a smartphone.

## 1.2 Problem statement
People with blindness or low vision encounter barriers when reading printed material, identifying products and objects, understanding visual scenes, and operating digital interfaces. Existing tools provide valuable capabilities, but users may still encounter fragmented workflows, language/localization limitations, uncertain AI output, connectivity constraints, and inaccessible interaction patterns.

## 1.3 Product goals
- G1: Provide reliable text extraction and read-aloud for supported printed materials.
- G2: Help users identify common objects in a captured image and understand approximate image-relative location.
- G3: Provide concise, evidence-grounded descriptions of captured scenes.
- G4: Support voice-first use and platform screen readers.
- G5: Provide a configurable low-vision interface.
- G6: Protect user images, audio and personal data through data minimization and explicit controls.
- G7: Validate usefulness with blind and low-vision users.

## 1.4 MVP scope
Included:
- Account and session management.
- Accessibility preferences and user-selected interaction profile.
- Camera capture and image quality guidance.
- OCR for supported Vietnamese and English printed text.
- Text reading using device or server TTS.
- Object recognition on a captured image.
- Scene description and follow-up questions about the same captured image.
- Voice input for supported commands where platform/provider support exists.
- Accessible task history with user-controlled deletion.
- Provider abstraction, usage limits, audit-safe operational logs.
- Admin configuration for provider status and system settings, without access to private user media by default.

Excluded:
- Autonomous navigation or obstacle avoidance.
- Road-crossing safety decisions.
- Indoor positioning infrastructure.
- Medical diagnosis, medication selection or dosing advice.
- Custom wearable hardware.
- Continuous always-on camera monitoring.
- Social network, marketplace or public sharing of user images.

## 1.5 Primary personas
### P1: Blind user
Uses a screen reader and audio output as primary interface. Needs predictable focus order, labelled controls, concise spoken feedback, and complete operation without visual confirmation.

### P2: Low-vision user
Uses residual vision with magnification, contrast and optional audio. Needs adjustable typography, high contrast, reduced clutter and flexible visual/audio presentation.

Personas are design aids, not assumptions that every person in a group has identical preferences.

## 1.6 Product success
Measure:
- Task completion rate by user group and task.
- Time on task.
- OCR character error rate and field exact-match rate.
- Object detection precision/recall on declared test sets.
- Unsupported or hallucinated claim rate.
- Screen-reader task completion.
- Error recovery rate.
- User-reported usefulness and confidence.
- Privacy deletion verification.

## 1.7 Product principles
1. User control before automation.
2. Accessible by default.
3. State uncertainty clearly.
4. Never trade safety for convenience.
5. Minimize collection and retention.
6. Support low-connectivity conditions where feasible.
7. Co-design and test with disabled users.

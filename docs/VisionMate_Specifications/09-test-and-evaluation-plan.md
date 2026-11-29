# 9. Test and Evaluation Plan

## 9.1 Test layers
- Unit: domain services, validation, provider adapters, safety rules.
- Integration: PostgreSQL, Redis/BullMQ, storage and provider mocks.
- API: authentication, ownership, validation, rate limits and error mapping.
- Mobile: camera permission, upload, playback, interruption and state restoration.
- Accessibility: TalkBack, VoiceOver, font scaling, contrast and focus order.
- AI evaluation: fixed datasets and human-reviewed outputs.
- User study: blind and low-vision participants.

## 9.2 Functional test cases
- TC-AUTH-001 register/login/logout and session invalidation.
- TC-ACC-001 persist and restore accessibility settings.
- TC-MEDIA-001 accept valid image; reject invalid MIME/signature.
- TC-MEDIA-002 enforce size and dimensions.
- TC-MEDIA-003 deny cross-user media access.
- TC-OCR-001 extract Vietnamese printed text.
- TC-OCR-002 extract English printed text.
- TC-OCR-003 return uncertainty on blur/low light.
- TC-OCR-004 preserve exact raw extracted critical fields.
- TC-OBJ-001 detect supported common objects.
- TC-OBJ-002 handle no detection without hallucination.
- TC-SCENE-001 return concise description.
- TC-SCENE-002 refuse road safety guarantee.
- TC-VOICE-001 interrupt speech immediately.
- TC-VOICE-002 provide typed fallback.
- TC-HIST-001 list only current user's history.
- TC-HIST-002 delete metadata and media.
- TC-ADMIN-001 deny default admin access to private media.

## 9.3 AI benchmark dataset
Build a consented, legally usable dataset with:
- Vietnamese medicine/package labels (no medical recommendation task).
- Vietnamese supermarket labels and price tags.
- Street signs and public notices.
- Restaurant menus.
- Printed documents.
- English examples.
- Blur, glare, low light, rotation, perspective and low-resolution variants.

Do not scrape private documents or collect identifiable images without a lawful basis and consent.

## 9.4 Metrics
OCR:
- Character Error Rate (CER)
- Word Error Rate (WER)
- Exact-match for critical fields
- Uncertainty detection recall

Object detection:
- Precision, recall and mAP where applicable
- False positive rate
- Per-class performance

Scene understanding:
- Human-rated factuality
- Unsupported-claim rate
- Omission rate for task-relevant objects
- Conciseness and usefulness

Usability:
- Task completion
- Time on task
- Recovery rate
- SUS or another validated usability measure
- Qualitative interviews

## 9.5 Release gates
- No unresolved critical security issue.
- No known critical screen-reader blocker in core workflows.
- All ownership and deletion tests pass.
- Safety regression tests pass.
- AI results show limitations and uncertainty appropriately.
- User study feedback reviewed and blocking issues addressed.
- Performance targets reported with device, network, dataset and percentile context.

## 9.6 Proposed MVP targets
Targets to validate, not claims:
- OCR: >=90% exact text success on a defined clean-print benchmark; separately report noisy-image performance.
- Core screen-reader flows: >=90% task completion in moderated usability tests.
- Object tasks: >=85% task success on a declared supported-object test set.
- Critical safety/security regression tests: 100% pass.
- Cloud task latency: p95 target <=8 seconds under defined test conditions.

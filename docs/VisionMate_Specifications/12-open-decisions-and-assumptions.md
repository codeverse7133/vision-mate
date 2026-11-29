# 12. Open Decisions and Assumptions

## Baseline assumptions
- The project starts as a new codebase unless an existing repository is supplied.
- Android is the first implementation target; architecture remains iOS-compatible.
- Vietnamese is the default language; English is also supported.
- Users explicitly initiate camera capture and cloud processing.
- Navigation is not part of MVP.
- Provider selection remains adapter-based and is not hardcoded until evaluated.

## Decisions to confirm before production
1. Authentication: email/password, OAuth, or passwordless.
2. Mobile framework: React Native managed workflow vs custom native modules.
3. OCR: on-device ML Kit, cloud OCR, or hybrid by language/device.
4. Vision model provider and regional availability.
5. STT/TTS provider and Vietnamese voice quality.
6. Object storage provider and retention defaults.
7. Hosting region and privacy/legal review.
8. Whether user history is enabled by default or opt-in.
9. Minimum Android/iOS versions and supported device matrix.
10. Cost budget and per-user AI usage limits.

## Risks requiring discovery
- Availability of blind and low-vision participants for co-design.
- Vietnamese OCR quality on real packaging and signs.
- Camera capture usability for blind users.
- AI vendor data handling terms.
- Performance on low-end Android devices and weak networks.
- Whether on-device processing is viable for the chosen device baseline.

## Go/no-go questions
- Can blind users independently complete the four MVP workflows?
- Can low-vision users configure the interface without assistance?
- Are OCR errors and uncertainty understandable?
- Are provider privacy terms acceptable?
- Can the system fail safely when AI or connectivity fails?

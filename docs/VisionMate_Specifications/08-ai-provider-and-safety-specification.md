# 8. AI Provider and Safety Specification

## 8.1 Provider abstraction
Define interfaces:
- OCRProvider.extract(image, languageHints)
- ObjectDetectionProvider.detect(image)
- VisionLanguageProvider.describe(image, question, responseMode)
- SpeechToTextProvider.transcribe(audio, language)
- TextToSpeechProvider.synthesize(text, language, voice, rate)

Provider adapters must normalize output and errors. Provider-specific SDK types must not leak into domain modules.

## 8.2 Provider selection criteria
Evaluate:
- Vietnamese and English quality.
- Latency and availability in Vietnam.
- Pricing and usage limits.
- Data residency and retention terms.
- Whether customer data is used for training.
- Mobile/on-device options.
- Rate limits and SDK maturity.
- Ability to return structured output and confidence/evidence.
- Accessibility of generated audio.

Do not commit to a vendor until these checks are completed.

## 8.3 Output contracts
OCR result:
- extractedText
- language
- blocks/lines where supported
- uncertainSegments
- providerConfidence (nullable)
- confidenceSemantics

Object result:
- label
- boundingBox normalized 0..1 (optional)
- score (provider-reported; calibration status declared)
- attributes (optional)

Scene result:
- conciseDescription
- evidenceReferences (OCR text or detected objects, if available)
- uncertaintyNotes
- safetyFlags

## 8.4 Safety policy
- No road-crossing safe/unsafe decision.
- No collision avoidance guarantee.
- No medical diagnosis or dosing recommendation.
- Medicine label reading must preserve extracted text and uncertainty.
- Never infer a person's identity.
- Avoid unnecessary face analysis, emotion inference or sensitive attribute inference.
- Never claim exact distance from a monocular image without validated depth.
- Distinguish visible evidence from interpretation.
- If the image is unclear, ask for recapture.
- If a request is outside capability, say so plainly.

## 8.5 Confidence handling
- Do not assume scores from different providers are comparable.
- Calibrate thresholds per model/task using a held-out dataset.
- Critical fields (medicine name, expiry date, dosage text) require stricter handling and user confirmation.
- Low confidence should trigger a clarification/recapture rather than a confident-sounding answer.
- Preserve original OCR string for traceability.

## 8.6 Privacy
- User-initiated capture only.
- Explicit consent before cloud upload.
- Private storage and short retention.
- Do not log images, audio, tokens or raw OCR content.
- Provide delete controls.
- Review vendor data processing terms before production.

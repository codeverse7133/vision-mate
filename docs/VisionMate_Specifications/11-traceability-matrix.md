# 11. Requirements Traceability Matrix

| Requirement | Module | API / Component | Test |
|---|---|---|---|
| FR-AUTH-001..003 | Auth | `/auth/*` | TC-AUTH-001 |
| FR-USER-001 | Users | `/users/me` | Profile API tests |
| FR-ACC-001..003 | Accessibility | `/accessibility/settings` | TC-ACC-001 |
| FR-MEDIA-001..007 | Media | `/media` | TC-MEDIA-001..003 |
| FR-READ-001..007 | Reader | `/reader/scan`, `/reader/tasks/:id` | TC-OCR-001..004 |
| FR-OBJ-001..005 | Vision | `/vision/objects` | TC-OBJ-001..002 |
| FR-SCENE-001..004 | Vision | `/vision/describe`, `/vision/questions` | TC-SCENE-001..002 |
| FR-VOICE-001..005 | Speech / Mobile | `/speech/*` | TC-VOICE-001..002 |
| FR-HIST-001..004 | History | `/history` | TC-HIST-001..002 |
| FR-FEED-001..002 | Feedback | `/feedback` | Feedback API tests |
| FR-ADMIN-001..003 | Admin | `/admin/*` | TC-ADMIN-001 |
| NFR-ACC-001..004 | Mobile | Native accessibility | Accessibility audit |
| NFR-SEC-001..003 | Platform | API/storage/auth | Security test suite |
| NFR-PRIV-001..003 | Media / Platform | Consent/retention/delete | Privacy tests |
| NFR-PERF-001..002 | All | Task processing | Load/performance tests |

Traceability is updated as endpoints and implementation details are finalized.

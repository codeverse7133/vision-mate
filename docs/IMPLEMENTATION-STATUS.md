# Implementation status – initial delivery

## Included
- [x] pnpm workspace
- [x] Docker Compose PostgreSQL and Redis
- [x] NestJS API bootstrap
- [x] global validation, CORS and Helmet
- [x] TypeORM DataSource with synchronize disabled
- [x] initial identity migration
- [x] user and refresh session entities
- [x] Argon2id password hashing
- [x] register/login/refresh/logout/me API
- [x] access JWT validation
- [x] unit and API contract tests

## Not yet implemented
- [ ] Redis-backed login throttling and refresh-token reuse-family revocation
- [ ] Email verification and password reset
- [ ] Mobile app screens and SecureStore integration
- [ ] Next.js admin application
- [ ] Users and Accessibility modules
- [ ] Provider integrations and media processing

## Known implementation note
Refresh-token rotation is implemented per session. A production-grade token-family model and detection/revocation of reuse of an already-rotated token should be added before public deployment. The current logout endpoint revokes a supplied refresh session; access JWTs naturally expire after the configured short TTL.

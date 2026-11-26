# VisionMate

VisionMate is an AI-assisted accessibility application for blind and low-vision users.

## Current implementation
- pnpm monorepo foundation
- NestJS API
- PostgreSQL + TypeORM migrations
- Redis infrastructure
- Authentication: register, login, refresh-token rotation, logout, current user
- Argon2id password hashing
- Hashed refresh-token persistence and per-session revocation
- API validation, security headers, CORS and health endpoint

## Prerequisites
- Node.js 22 LTS or newer
- pnpm 10
- Docker Desktop
- Git

## Setup (Windows PowerShell)
```powershell
Copy-Item .env.example .env
# Edit .env and replace JWT_ACCESS_SECRET with a long random secret.
corepack prepare pnpm@10.22.0 --activate
pnpm install
docker compose up -d
pnpm --filter @visionmate/api migration:run
pnpm dev:api
```

If PowerShell blocks `pnpm.ps1`, use `pnpm.cmd` or Git Bash. If Corepack cannot create shims on Windows, install pnpm globally using `npm install -g pnpm@10`.

API: `http://localhost:3000/api/v1`  
Health: `GET http://localhost:3000/api/v1/health`

## Authentication endpoints
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me` (Bearer access token)

For mobile, store the refresh token using platform secure storage (Android Keystore/iOS Keychain through a maintained Expo SecureStore package). Never store it in AsyncStorage or logs. This starter returns refresh tokens in JSON because this is a native-mobile token flow, not an HttpOnly-cookie flow. A web admin should use a separate HttpOnly-cookie/BFF session strategy.

## Migration policy
` synchronize: false` is enforced. Schema changes must be TypeORM migrations. Do not enable synchronize in production.

## Important
This is a development foundation, not a production-certified identity service. Before public release add email verification, password reset, brute-force protection with Redis, device/session management UX, security review, backup strategy and deployment secrets management.

import { createHmac, randomBytes, createHash, timingSafeEqual } from 'node:crypto'

function secret() {
  const value = process.env.AUTH_ACCESS_SECRET
  if (!value || value.length < 32) throw new Error('AUTH_ACCESS_SECRET must contain at least 32 characters')
  return value
}
export function signAccessToken(payload: Record<string, string | number>) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const data = `${header}.${body}`
  return `${data}.${createHmac('sha256', secret()).update(data).digest('base64url')}`
}
export function verifyAccessToken(token: string): Record<string, string | number> | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const data = `${parts[0]}.${parts[1]}`
  const expected = createHmac('sha256', secret()).update(data).digest()
  let supplied: Buffer
  try {
    supplied = Buffer.from(parts[2], 'base64url')
  } catch {
    return null
  }
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as Record<string, string | number>
    if (typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}
export function createRefreshToken() {
  return randomBytes(48).toString('base64url')
}
export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

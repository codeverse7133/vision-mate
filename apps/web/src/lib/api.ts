const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1'
export { apiBase }
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const request = () => fetch(`${apiBase}${path}`, { ...init, credentials: 'include', headers: { 'Content-Type': 'application/json', ...init?.headers } })
  let response = await request()
  if (response.status === 401 && !['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'].includes(path)) {
    const refreshed = await fetch(`${apiBase}/auth/refresh`, { method: 'POST', credentials: 'include' })
    if (refreshed.ok) response = await request()
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message ?? 'The API request failed.')
  }
  return response.json() as Promise<T>
}

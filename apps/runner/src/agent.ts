import { chromium, type Browser, type BrowserContext } from 'playwright'
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createDecipheriv } from 'node:crypto'
import dotenv from 'dotenv'
dotenv.config({ path: '../../.env' })

type RunnerJob = {
  id: string
  type: 'discovery' | 'test_execution'
  payload: Record<string, unknown>
  attempts: number
}
type TestStep = Record<string, unknown> & { type: string }
const apiBase = (process.env.WEBPILOT_API_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '')
const token = process.env.WEBPILOT_RUNNER_TOKEN ?? ''
const configuredPollMs = Number(process.env.RUNNER_POLL_INTERVAL_MS ?? 3000)
const pollMs = Number.isFinite(configuredPollMs) ? Math.max(1000, configuredPollMs) : 3000
const allowPrivate = process.env.RUNNER_ALLOW_PRIVATE_NETWORK === 'true'

function required(value: string, name: string) {
  if (!value) throw new Error(`${name} is required`)
}
function ipv4Private(ip: string) {
  const p = ip.split('.').map(Number)
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true
  return p[0] === 10 || p[0] === 127 || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168)
}
function ipv4Reserved(ip: string) {
  const p = ip.split('.').map(Number)
  return p[0] === 0 || p[0] >= 224 || (p[0] === 169 && p[1] === 254) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127)
}
function ipv6Private(ip: string) {
  const value = ip.toLowerCase().split('%')[0]
  return value === '::1' || value.startsWith('fc') || value.startsWith('fd')
}
function ipv6Reserved(ip: string) {
  const value = ip.toLowerCase().split('%')[0]
  return (
    value === '::' ||
    value.startsWith('ff') ||
    value.startsWith('fe8') ||
    value.startsWith('fe9') ||
    value.startsWith('fea') ||
    value.startsWith('feb')
  )
}
async function assertSafeTarget(raw: string) {
  if (raw === 'about:blank' || raw.startsWith('data:') || raw.startsWith('blob:')) return
  const url = new URL(raw)
  if (!['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol) || url.username || url.password)
    throw new Error(`Blocked unsupported navigation target: ${url.protocol}`)
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (
    host === 'metadata.google.internal' ||
    host === 'metadata' ||
    host === 'instance-data.ec2.internal' ||
    host === '169.254.169.254'
  )
    throw new Error(`Blocked cloud metadata host: ${host}`)
  if (!allowPrivate && (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')))
    throw new Error(
      `Blocked local or metadata host: ${host}. Set RUNNER_ALLOW_PRIVATE_NETWORK=true only for a trusted local project.`,
    )
  const version = isIP(host)
  const addresses = version ? [{ address: host, family: version }] : await lookup(host, { all: true, verbatim: true })
  if (!addresses.length) throw new Error(`Unable to resolve host: ${host}`)
  for (const item of addresses) {
    const mappedIpv4 =
      item.family === 6 && item.address.toLowerCase().startsWith('::ffff:') ? item.address.slice(7) : null
    const reserved =
      item.family === 4
        ? ipv4Reserved(item.address)
        : mappedIpv4
          ? ipv4Reserved(mappedIpv4)
          : ipv6Reserved(item.address)
    const privateAddress =
      item.family === 4 ? ipv4Private(item.address) : mappedIpv4 ? ipv4Private(mappedIpv4) : ipv6Private(item.address)
    if (reserved || (!allowPrivate && privateAddress))
      throw new Error(`Blocked private, link-local, or reserved network address for ${host}`)
  }
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const payload = (await response.json().catch(() => ({}))) as { message?: string | string[] }
  if (!response.ok)
    throw new Error(
      Array.isArray(payload.message)
        ? payload.message.join('; ')
        : (payload.message ?? `API request failed (${response.status})`),
    )
  return payload as T
}
function decryptEnvironmentSecrets(ciphertext: unknown): Record<string, string> {
  if (typeof ciphertext !== 'string' || !ciphertext) return {}
  const keyValue = process.env.SECRETS_ENCRYPTION_KEY ?? ''
  const key = Buffer.from(keyValue, 'base64')
  if (key.length !== 32)
    throw new Error('SECRETS_ENCRYPTION_KEY must be the same base64 32-byte key configured in the API')
  const [ivText, tagText, dataText] = ciphertext.split(':')
  if (!ivText || !tagText || !dataText) throw new Error('Environment secret payload is malformed')
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivText, 'base64'))
  decipher.setAuthTag(Buffer.from(tagText, 'base64'))
  return JSON.parse(
    Buffer.concat([decipher.update(Buffer.from(dataText, 'base64')), decipher.final()]).toString('utf8'),
  ) as Record<string, string>
}
function resolveValue(value: unknown, secrets: Record<string, string>) {
  if (typeof value !== 'string') throw new Error('Test DSL values must be strings')
  return value.replace(/\{\{ENV:([A-Za-z_][A-Za-z0-9_]*)\}\}/g, (_match, key: string) => {
    if (!(key in secrets)) throw new Error(`Environment secret ${key} is not configured`)
    return secrets[key]
  })
}
async function attachRequestGuard(context: BrowserContext, allowedNavigationOrigin: string) {
  await context.route('**/*', async (route) => {
    try {
      const request = route.request()
      const requestUrl = request.url()
      if (request.isNavigationRequest() && new URL(requestUrl).origin !== allowedNavigationOrigin)
        throw new Error('Cross-origin page navigation is blocked')
      await assertSafeTarget(requestUrl)
      await route.continue()
    } catch {
      await route.abort('blockedbyclient')
    }
  })
  // WebSocket tunnelling is not needed by the current deterministic DSL; block it to avoid an unguarded network path.
  await context.routeWebSocket('**/*', (route) =>
    route.close({ code: 1008, reason: 'WebPilot runner blocks WebSocket connections in this version' }),
  )
}
async function discover(job: RunnerJob) {
  const baseUrl = String(job.payload.baseUrl ?? '')
  await assertSafeTarget(baseUrl)
  const requestedPages = Number(job.payload.maxPages ?? 10)
  const maxPages = Number.isFinite(requestedPages) ? Math.min(Math.max(requestedPages, 1), 30) : 10
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ ignoreHTTPSErrors: false, serviceWorkers: 'block' })
  const origin = new URL(baseUrl).origin
  await attachRequestGuard(context, origin)
  const page = await context.newPage()
  const queue = [new URL(baseUrl).toString()]
  const visited = new Set<string>()
  const pages: Array<Record<string, unknown>> = []
  try {
    while (queue.length && pages.length < maxPages) {
      const current = queue.shift()!
      const normalized = new URL(current)
      normalized.hash = ''
      const url = normalized.toString()
      if (visited.has(url)) continue
      visited.add(url)
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
        const data = await page.evaluate(() => {
          const short = (value: string | null | undefined, max = 180) =>
            (value ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
          const selector = (el: Element) => {
            const testId = el.getAttribute('data-testid')
            if (testId) return `[data-testid="${CSS.escape(testId)}"]`
            const id = el.getAttribute('id')
            if (id) return `#${CSS.escape(id)}`
            const name = el.getAttribute('name')
            if (name) return `${el.tagName.toLowerCase()}[name="${CSS.escape(name)}"]`
            return el.tagName.toLowerCase()
          }
          const forms = Array.from(document.querySelectorAll('form'))
            .slice(0, 50)
            .map((form) => ({
              action: form.getAttribute('action') ?? '',
              method: (form.getAttribute('method') ?? 'get').toLowerCase(),
              selector: selector(form),
              fields: Array.from(form.querySelectorAll('input,textarea,select,button'))
                .slice(0, 40)
                .map((el) => ({
                  tag: el.tagName.toLowerCase(),
                  type: el.getAttribute('type') ?? '',
                  name: el.getAttribute('name') ?? '',
                  id: el.getAttribute('id') ?? '',
                  placeholder: short(el.getAttribute('placeholder'), 100),
                  label: short(el.getAttribute('aria-label') || el.textContent, 100),
                  required: el.hasAttribute('required'),
                  selector: selector(el),
                })),
            }))
          const buttons = Array.from(document.querySelectorAll('button,[role="button"],input[type="submit"]'))
            .slice(0, 100)
            .map((el) => ({
              text: short(el.textContent || el.getAttribute('value') || el.getAttribute('aria-label')),
              selector: selector(el),
              disabled: (el as HTMLButtonElement).disabled,
            }))
          const links = Array.from(document.querySelectorAll('a[href]'))
            .slice(0, 200)
            .map((el) => ({
              text: short(el.textContent || el.getAttribute('aria-label')),
              href: (el as HTMLAnchorElement).href,
              selector: selector(el),
            }))
          return { title: document.title, forms, buttons, links }
        })
        const pageUrl = new URL(page.url())
        pageUrl.search = ''
        pageUrl.hash = ''
        const safeLinks = data.links.flatMap((link) => {
          try {
            const target = new URL(link.href)
            if (target.origin !== origin) return []
            target.search = ''
            target.hash = ''
            return [{ ...link, href: target.toString() }]
          } catch {
            return []
          }
        })
        pages.push({
          url: pageUrl.toString(),
          title: data.title,
          forms: data.forms,
          buttons: data.buttons,
          links: safeLinks,
        })
        for (const link of safeLinks) {
          try {
            const next = new URL(link.href)
            if (next.origin === origin && ['http:', 'https:'].includes(next.protocol)) {
              next.hash = ''
              if (!visited.has(next.toString()) && !queue.includes(next.toString()) && queue.length < maxPages * 5)
                queue.push(next.toString())
            }
          } catch {
            /* ignore malformed links */
          }
        }
      } catch (error) {
        pages.push({
          url,
          title: '',
          error: error instanceof Error ? error.message : 'Navigation failed',
          forms: [],
          buttons: [],
          links: [],
        })
      }
    }
  } finally {
    await context.close()
    await browser.close()
  }
  const safeBaseUrl = new URL(baseUrl)
  safeBaseUrl.search = ''
  safeBaseUrl.hash = ''
  return { baseUrl: safeBaseUrl.toString(), pageCount: pages.length, pages, discoveredAt: new Date().toISOString() }
}
async function uploadEvidence(jobId: string, executionId: string, filename: string, mimeType: string, bytes: Buffer) {
  if (bytes.length > 4 * 1024 * 1024) return
  await api(`/runner-agent/jobs/${jobId}/evidence`, {
    executionId,
    filename,
    mimeType,
    contentBase64: bytes.toString('base64'),
  })
}
async function executePlan(job: RunnerJob) {
  const payload = job.payload
  const executionId = String(payload.executionId ?? '')
  const baseUrl = String(payload.baseUrl ?? '')
  await assertSafeTarget(baseUrl)
  const secrets = decryptEnvironmentSecrets(payload.environmentSecretsCiphertext)
  const cases = Array.isArray(payload.cases)
    ? (payload.cases as Array<{ id: string; name: string; steps: TestStep[] }>)
    : []
  if (!executionId || !cases.length) throw new Error('Execution job payload is incomplete')
  const browser: Browser = await chromium.launch({ headless: true })
  const tempDir = await mkdtemp(join(tmpdir(), 'webpilot-'))
  const results: Array<Record<string, unknown>> = []
  let passed = 0
  let failed = 0
  try {
    for (const testCase of cases) {
      const context = await browser.newContext({ ignoreHTTPSErrors: false, serviceWorkers: 'block' })
      await attachRequestGuard(context, new URL(baseUrl).origin)
      const page = await context.newPage()
      const tracePath = join(tempDir, `${testCase.id}.zip`)
      const baseHasSensitiveUrlParts = Boolean(new URL(baseUrl).search || new URL(baseUrl).hash)
      const traceSafe =
        !baseHasSensitiveUrlParts &&
        !testCase.steps.some(
          (step) =>
            step.type === 'fill' ||
            step.type === 'select' ||
            (step.type === 'navigate' &&
              typeof step.path === 'string' &&
              (step.path.includes('?') || step.path.includes('#'))),
        )
      if (traceSafe) await context.tracing.start({ screenshots: false, snapshots: false, sources: false })
      let caseError: string | null = null
      let completedSteps = 0
      try {
        for (let index = 0; index < testCase.steps.length; index += 1) {
          const step = testCase.steps[index]
          const type = step.type
          if (type === 'navigate') {
            const target = new URL(String(step.path), baseUrl).toString()
            if (new URL(target).origin !== new URL(baseUrl).origin)
              throw new Error('navigate steps must remain on the environment origin')
            await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 })
          } else if (type === 'click') await page.locator(String(step.selector)).first().click({ timeout: 10000 })
          else if (type === 'fill')
            await page
              .locator(String(step.selector))
              .first()
              .fill(resolveValue(step.value, secrets), { timeout: 10000 })
          else if (type === 'select')
            await page
              .locator(String(step.selector))
              .first()
              .selectOption(resolveValue(step.value, secrets), { timeout: 10000 })
          else if (type === 'check') await page.locator(String(step.selector)).first().check({ timeout: 10000 })
          else if (type === 'uncheck') await page.locator(String(step.selector)).first().uncheck({ timeout: 10000 })
          else if (type === 'expectVisible')
            await page.locator(String(step.selector)).first().waitFor({ state: 'visible', timeout: 10000 })
          else if (type === 'expectText') {
            const actual = await page.locator(String(step.selector)).first().innerText({ timeout: 10000 })
            if (!actual.includes(String(step.text)))
              throw new Error(`Expected text was not found in ${String(step.selector)}`)
          } else if (type === 'expectUrl') {
            const pattern = String(step.pattern)
            if (!page.url().includes(pattern)) throw new Error(`Current URL does not contain expected text: ${pattern}`)
          } else if (type === 'screenshot') {
            /* screenshot is captured after every step */
          } else throw new Error(`Unsupported test step: ${type}`)
          completedSteps = index + 1
          await page.addStyleTag({
            content:
              'input:not([type=checkbox]):not([type=radio]), textarea, select, [contenteditable="true"] { color: transparent !important; text-shadow: none !important; caret-color: transparent !important; } input::placeholder, textarea::placeholder { color: transparent !important; }',
          })
          const screenshot = await page.screenshot({ type: 'png', fullPage: true, animations: 'disabled' })
          await uploadEvidence(job.id, executionId, `${testCase.id}-step-${index + 1}.png`, 'image/png', screenshot)
        }
      } catch (error) {
        caseError = error instanceof Error ? error.message : 'Test step failed'
      } finally {
        if (traceSafe) {
          try {
            await context.tracing.stop({ path: tracePath })
            const trace = await readFile(tracePath)
            await uploadEvidence(job.id, executionId, `${testCase.id}-trace.zip`, 'application/zip', trace)
          } catch {
            /* trace evidence is best effort */
          }
        }
        await context.close()
      }
      if (caseError) failed += 1
      else passed += 1
      results.push({
        testCaseId: testCase.id,
        name: testCase.name,
        status: caseError ? 'failed' : 'passed',
        completedSteps,
        totalSteps: testCase.steps.length,
        error: caseError,
      })
    }
  } finally {
    await browser.close()
    await rm(tempDir, { recursive: true, force: true })
  }
  return {
    executionId,
    status: failed === 0 ? 'passed' : 'failed',
    passed,
    failed,
    total: cases.length,
    testCases: results,
    completedAt: new Date().toISOString(),
  }
}

export async function runAgent() {
  required(token, 'WEBPILOT_RUNNER_TOKEN')
  console.log(`WebPilot runner connected to ${apiBase}`)
  let activeJobId: string | undefined
  let heartbeatBusy = false
  const heartbeat = setInterval(async () => {
    if (heartbeatBusy) return
    heartbeatBusy = true
    try {
      await api('/runner-agent/heartbeat', { activeJobId })
    } catch (error) {
      console.error('Runner heartbeat failed:', error instanceof Error ? error.message : error)
    } finally {
      heartbeatBusy = false
    }
  }, 20_000)
  try {
    await api('/runner-agent/heartbeat', {})
    while (true) {
      try {
        const job = await api<RunnerJob | null>('/runner-agent/jobs/claim', {})
        if (!job) {
          await new Promise((resolve) => setTimeout(resolve, pollMs))
          continue
        }
        activeJobId = job.id
        console.log(`Claimed ${job.type} job ${job.id}`)
        try {
          const result = job.type === 'discovery' ? await discover(job) : await executePlan(job)
          await api(`/runner-agent/jobs/${job.id}/complete`, { result })
          console.log(`Completed job ${job.id}`)
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown runner error'
          await api(`/runner-agent/jobs/${job.id}/fail`, { error: message })
          console.error(`Job ${job.id} failed: ${message}`)
        } finally {
          activeJobId = undefined
        }
      } catch (error) {
        console.error('Runner polling error:', error instanceof Error ? error.message : error)
        await new Promise((resolve) => setTimeout(resolve, Math.max(pollMs, 5000)))
      }
    }
  } finally {
    clearInterval(heartbeat)
  }
}

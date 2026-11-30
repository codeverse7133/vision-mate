import os from 'node:os'
import process from 'node:process'
import { chromium } from 'playwright'
import { runAgent } from './agent.js'

async function doctor() {
  console.log('WebPilot Runner Doctor')
  console.log(`Node.js: ${process.version}`)
  console.log(`Platform: ${os.platform()} ${os.arch()}`)
  console.log(`API URL: ${process.env.WEBPILOT_API_URL ?? 'http://localhost:4000/api/v1'}`)
  console.log(`Private network access: ${process.env.RUNNER_ALLOW_PRIVATE_NETWORK === 'true' ? 'enabled (trusted local network)' : 'blocked by default'}`)
  try { const browser = await chromium.launch({ headless: true }); console.log(`Chromium: installed (${browser.version()})`); await browser.close() }
  catch { console.log('Chromium: not installed. Run: pnpm --filter @webpilot/runner exec playwright install chromium') }
}
const command = process.argv[2]
if (command === 'doctor') void doctor()
else if (command === 'run') void runAgent().catch(error => { console.error(error); process.exitCode = 1 })
else console.log('Usage: pnpm --filter @webpilot/runner doctor | run')

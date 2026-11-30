import os from 'node:os'
import process from 'node:process'
import { chromium } from 'playwright'

async function doctor() {
  console.log('WebPilot Runner Doctor')
  console.log(`Node.js: ${process.version}`)
  console.log(`Platform: ${os.platform()} ${os.arch()}`)
  try {
    const browser = await chromium.launch({ headless: true })
    console.log(`Chromium: installed (${browser.version()})`)
    await browser.close()
  } catch {
    console.log('Chromium: not installed. Run: pnpm --filter @webpilot/runner exec playwright install chromium')
  }
}

if (process.argv[2] === 'doctor') void doctor()
else console.log('Usage: pnpm --filter @webpilot/runner doctor')

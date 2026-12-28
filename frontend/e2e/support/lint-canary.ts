/**
 * Proves that the no-mock lint rules (oxlint.config.ts) still work. Nothing
 * imports or runs this file.
 *
 * Every line below breaks a rule on purpose, behind a disable comment. When a
 * rule stops reporting, for example after an oxlint upgrade, its comment is
 * unused and `bun run lint` fails. Add a line here for every new rule.
 */
// oxlint-disable-next-line eslint-js/no-restricted-imports
import { chromium } from '@playwright/test'
// oxlint-disable-next-line eslint-js/no-restricted-imports
import { api } from '../../src/lib/api-client'
// oxlint-disable-next-line eslint-js/no-restricted-imports
import type {} from '@/lib/query-keys'
import { test, type Page } from '../fixtures'

export async function canary(page: Page) {
  // oxlint-disable-next-line no-restricted-properties
  await page.route('**', r => r.abort())
  // oxlint-disable-next-line no-restricted-properties
  await page.waitForTimeout(1)
  // oxlint-disable-next-line no-restricted-properties
  await page.setContent('')
  // oxlint-disable-next-line no-restricted-properties
  await page.addInitScript(() => {})
  // oxlint-disable-next-line no-restricted-properties
  await page.context().newCDPSession(page)
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  await page.evaluate('1')
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  window.fetch = fetch
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  Object.assign(window, { fetch })
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  Response.prototype.json = async () => ({})
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  const byName = 'route'
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  const cdpCommand = 'Fetch.enable'
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  await import('../fixtures')
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  test.describe.configure({ retries: 1 })
  // oxlint-disable-next-line eslint-js/no-restricted-syntax
  test.skip()
  return [chromium, api, byName, cdpCommand]
}

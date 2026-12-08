import { type Page, devices, expect, test } from '@playwright/test'

// Device descriptors carry `defaultBrowserType`, which cannot be switched inside a file. The point
// is the phone's screen, touch and user agent, not its engine.
function emulate(name: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...descriptor } = devices[name]
  return descriptor
}

const notice = (page: Page) =>
  page.getByRole('dialog', { name: /built for a bigger screen/ })
const dashboard = (page: Page) =>
  page.getByRole('heading', { name: 'Parallel coordinates' })

test.describe('on a phone', () => {
  test.use(emulate('iPhone 15'))

  test('shows the notice and does not fetch the dataset', async ({ page }) => {
    const dataRequests: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('/data/')) dataRequests.push(request.url())
    })

    await page.goto('/')
    await expect(notice(page)).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'View the code on GitHub' }),
    ).toHaveAttribute(
      'href',
      'https://github.com/jaworskig00/design-space-explorer',
    )
    await page.waitForLoadState('networkidle')

    expect(dataRequests).toEqual([])
    await expect(dashboard(page)).toHaveCount(0)
  })

  test('copies a link to open later', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/')

    await page.getByRole('button', { name: 'Copy link for later' }).click()

    await expect(
      page.getByRole('button', { name: 'Link copied' }),
    ).toBeVisible()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(new URL(copied).pathname).toBe('/')
  })

  test('lets the visitor continue, and remembers it for the session', async ({
    page,
  }) => {
    await page.goto('/')
    await page
      .getByRole('button', { name: 'Continue on this phone anyway' })
      .click()

    await expect(notice(page)).toHaveCount(0)
    await expect(dashboard(page)).toBeVisible()

    await page.reload()
    await expect(dashboard(page)).toBeVisible()
    await expect(notice(page)).toHaveCount(0)
  })

  test('skips the notice with ?desktop=1', async ({ page }) => {
    await page.goto('/?desktop=1')
    await expect(dashboard(page)).toBeVisible()
    await expect(notice(page)).toHaveCount(0)
  })
})

test.describe('on a tablet', () => {
  test.use(emulate('iPad Mini'))

  test('goes straight to the app', async ({ page }) => {
    await page.goto('/')
    await expect(dashboard(page)).toBeVisible()
    await expect(notice(page)).toHaveCount(0)
  })
})

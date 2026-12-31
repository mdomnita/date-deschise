import { expect, test } from '@playwright/test'

test('searches CAEN and displays its classification details', async ({ page }) => {
  await page.route('https://mock-api.test/api/caen**', async route => {
    await route.fulfill({
      json: {
        total: 1,
        results: [{
          cod_caen: '0111',
          denumire: 'Cultivarea cerealelor (exclusiv orez), plantelor leguminoase și a plantelor oleaginoase',
          sectiune_cod: 'A',
          sectiune: 'Agricultură, silvicultură și pescuit',
          diviziune_cod: '01',
          diviziune: 'Agricultură, vânătoare și servicii anexe',
          grupa_cod: '011',
          grupa: 'Cultivarea plantelor nepermanente',
        }],
      },
    })
  })

  await page.goto('/caen')
  await page.getByRole('textbox').fill('0111')

  const result = page.locator('article').filter({ hasText: '0111' })
  await expect(result.getByRole('heading', { name: /Cultivarea cerealelor/ })).toBeVisible()
  await expect(result).toContainText('Agricultură, silvicultură și pescuit')
  await expect(result).toContainText('Cultivarea plantelor nepermanente')
})

test('searches SIRUTA and shows locality hierarchy metadata', async ({ page }) => {
  await page.route('https://mock-api.test/api/siruta/cautare**', async route => {
    await route.fulfill({
      json: {
        total: 1,
        results: [{
          cod_siruta: 179132,
          denumire: 'București',
          tip_cod: 1,
          tip_abrev: 'MUN.',
          tip_denumire: 'Municipiu',
          cod_judet: 179,
          judet_denumire: 'București',
        }],
      },
    })
  })

  await page.goto('/siruta')
  await page.getByRole('textbox').fill('București')

  const result = page.locator('article').filter({ hasText: '179132' })
  await expect(result.getByRole('heading', { name: 'București' })).toBeVisible()
  await expect(result).toContainText('Municipiu')
})

test('navigates between sections and supports browser history', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'CAEN Rev. 3' }).first().click()
  await expect(page).toHaveURL(/\/caen$/)
  await expect(page.getByRole('heading', { name: 'Coduri CAEN Rev. 3' })).toBeVisible()

  await page.getByRole('link', { name: 'SIRUTA' }).first().click()
  await expect(page).toHaveURL(/\/siruta$/)
  await expect(page.getByRole('heading', { name: 'Coduri SIRUTA' })).toBeVisible()

  await page.goBack()
  await expect(page).toHaveURL(/\/caen$/)
  await page.goForward()
  await expect(page).toHaveURL(/\/siruta$/)
})

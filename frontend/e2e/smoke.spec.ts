import { test, expect } from '@playwright/test'

test.describe('Landing e Pricing', () => {
  test('landing tem link para /pricing', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Preços' }).first()).toBeVisible()
  })

  test('página /pricing exibe os três planos e o aviso de novos produtos', async ({ page }) => {
    await page.goto('/pricing')
    await expect(page.getByRole('heading', { name: 'Open Source' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Clínica Pro' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Enterprise / White Label' })).toBeVisible()
    await expect(
      page.getByText('Mais produtos para Medicina do Trabalho e Segurança do Trabalho'),
    ).toBeVisible()
  })
})
import { test, expect } from '@playwright/test';

test('QuickKart storefront loads and displays login navigation', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await expect(page.getByText('QuickKart')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
});


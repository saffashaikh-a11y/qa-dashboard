import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://platform.claude.com/docs/en/home');
  await page.getByTestId('docs-home-page').getByTestId('commandk-search').click();
  await page.getByRole('listbox', { name: 'Results' }).click();
  await page.locator('#content-container').getByRole('link', { name: 'Explicit cache breakpoints', exact: true }).click();
  await page.getByRole('link', { name: 'Automatic caching' }).nth(1).click();
});
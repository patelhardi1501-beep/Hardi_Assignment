import { test, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/saucedemo/login.page';

test('problem user product images match their products @problem', async ({ page }) => {
  test.fail(true, 'Known problem_user defect: product images are mismatched. Keep the defect visible.');
  const login = new LoginPage(page);
  await login.open();
  await login.login(
    process.env.SAUCEDEMO_PROBLEM_USERNAME ?? 'problem_user',
    process.env.SAUCEDEMO_PASSWORD ?? ''
  );
  const backpack = page.getByTestId('inventory-item').filter({ hasText: 'Sauce Labs Backpack' });
  await expect(backpack.locator('img')).toHaveAttribute('src', /sauce-backpack/);
});

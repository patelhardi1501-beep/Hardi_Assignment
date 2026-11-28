import { test, expect } from '../../src/fixtures/test';
import { LoginPage } from '../../src/pages/saucedemo/login.page';
import { InventoryPage } from '../../src/pages/saucedemo/inventory.page';

const password = process.env.SAUCEDEMO_PASSWORD;
if (!password) throw new Error('Set SAUCEDEMO_PASSWORD in .env or the environment');

test.describe('Sauce Demo @regression', () => {
  test('standard user can sign in @standard @smoke', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(process.env.SAUCEDEMO_USERNAME ?? '', password);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('invalid credentials show an actionable error @invalid', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('not-a-user', 'incorrect-password');
    await expect(login.error).toContainText('Username and password do not match');
  });

  test('locked-out user is denied access @locked', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(process.env.SAUCEDEMO_LOCKED_USERNAME ?? 'locked_out_user', password);
    await expect(login.error).toContainText('locked out');
  });

  test('inventory can be sorted by price', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(process.env.SAUCEDEMO_USERNAME ?? '', password);
    const sort = page.getByRole('combobox');
    await sort.selectOption('lohi');
    const prices = await page.getByTestId('inventory-item-price').allTextContents();
    const numericPrices = prices.map((price) => Number(price.replace('$', '')));
    expect(numericPrices).toEqual([...numericPrices].sort((a, b) => a - b));
  });

  test('standard user can add and remove an inventory item @standard', async ({ standardUserPage }) => {
    const inventory = new InventoryPage(standardUserPage);
    await standardUserPage.goto('/inventory.html');
    await inventory.expectLoaded();
    await inventory.addItem('Sauce Labs Backpack');
    await expect(inventory.cart).toContainText('1');
    await inventory.removeItem('Sauce Labs Backpack');
    await expect(inventory.cart).not.toContainText('1');
  });

  test('standard user can complete checkout @standard', async ({ standardUserPage }) => {
    await standardUserPage.goto('/inventory.html');
    await standardUserPage.getByRole('button', { name: 'Add to cart' }).first().click();
    await standardUserPage.getByTestId('shopping-cart-link').click();
    await standardUserPage.getByRole('button', { name: 'Checkout' }).click();
    await standardUserPage.getByLabel('First Name').fill('Taylor');
    await standardUserPage.getByLabel('Last Name').fill('Tester');
    await standardUserPage.getByLabel('Zip/Postal Code').fill('10001');
    await standardUserPage.getByRole('button', { name: 'Continue' }).click();
    await expect(standardUserPage.getByTestId('total-label')).toContainText('Total');
    await standardUserPage.getByRole('button', { name: 'Finish' }).click();
    await expect(standardUserPage.getByText('Thank you for your order!')).toBeVisible();
  });

  test('standard user checkout validates required customer information @standard', async ({ standardUserPage }) => {
    await standardUserPage.goto('/inventory.html');
    await standardUserPage.getByRole('button', { name: 'Add to cart' }).first().click();
    await standardUserPage.getByTestId('shopping-cart-link').click();
    await standardUserPage.getByRole('button', { name: 'Checkout' }).click();
    await standardUserPage.getByRole('button', { name: 'Continue' }).click();
    await expect(standardUserPage.getByTestId('error')).toContainText('First Name is required');
  });

  test('logged-out user cannot open inventory directly', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('performance user inventory eventually becomes usable @performance', async ({ performanceUserPage }) => {
    await performanceUserPage.goto('/inventory.html');
    await expect(performanceUserPage.getByText('Products', { exact: true })).toBeVisible();
    await expect(performanceUserPage.getByTestId('inventory-item')).toHaveCount(6);
  });
});

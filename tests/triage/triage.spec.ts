import { test, expect } from '../../src/fixtures/test';

test('cart badge reflects an item added by this test', async ({ standardUserPage }) => {
  await standardUserPage.goto('/inventory.html');
  await standardUserPage.getByRole('button', { name: 'Add to cart' }).first().click();
  await expect(standardUserPage.getByTestId('shopping-cart-badge')).toHaveText('1');
});

test('checkout summary shows the price of the item added by this test', async ({ standardUserPage }) => {
  await standardUserPage.goto('/inventory.html');
  const backpack = standardUserPage
    .getByTestId('inventory-item')
    .filter({ hasText: 'Sauce Labs Backpack' });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();
  await standardUserPage.getByTestId('shopping-cart-link').click();
  await expect(standardUserPage.getByTestId('inventory-item-price')).toHaveText('$29.99');
  await standardUserPage.getByRole('button', { name: 'Checkout' }).click();
  await expect(standardUserPage).toHaveURL(/checkout-step-one\.html/);
});

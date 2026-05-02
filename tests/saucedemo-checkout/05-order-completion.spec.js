// spec: specs/saucedemo-checkout-test-plan.md - AC4: Order Completion
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';

async function proceedToCheckoutOverview(page) {
  await page.goto(BASE_URL);
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*\/inventory\.html/);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('[data-test="shopping-cart-link"]').click();
  await page.locator('[data-test="checkout"]').click();
  await page.locator('[data-test="firstName"]').fill('John');
  await page.locator('[data-test="lastName"]').fill('Doe');
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.locator('[data-test="continue"]').click();
  await expect(page).toHaveURL(/.*\/checkout-step-two\.html/);
}

test.describe('Order Completion Tests - AC4', () => {
  test('Clicking Finish shows Thank You confirmation page', async ({ page }) => {
    await proceedToCheckoutOverview(page);
    await page.locator('[data-test="finish"]').click();
    await expect(page).toHaveURL(/.*\/checkout-complete\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Complete!');
  });

  test('Order complete shows success message and pony image', async ({ page }) => {
    await proceedToCheckoutOverview(page);
    await page.locator('[data-test="finish"]').click();
    await expect(page).toHaveURL(/.*\/checkout-complete\.html/);
    await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    await expect(page.locator('[data-test="complete-text"]')).toContainText('Your order has been dispatched');
    await expect(page.locator('[data-test="pony-express"]')).toBeVisible();
  });

  test('Back Home button returns to products page', async ({ page }) => {
    await proceedToCheckoutOverview(page);
    await page.locator('[data-test="finish"]').click();
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
  });

  test('Cart is cleared after order completion', async ({ page }) => {
    await proceedToCheckoutOverview(page);
    await page.locator('[data-test="finish"]').click();
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });

  test('All Add to Cart buttons reset after order completion', async ({ page }) => {
    await proceedToCheckoutOverview(page);
    await page.locator('[data-test="finish"]').click();
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
    await expect(page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]')).toBeVisible();
  });

  test('Complete end-to-end happy path checkout', async ({ page }) => {
    // STEP 1: Login
    await page.goto(BASE_URL);
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    // STEP 2: Add items
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    // STEP 3: View cart (AC1)
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/.*\/cart\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Your Cart');
    // STEP 4: Checkout info (AC2)
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/.*\/checkout-step-one\.html/);
    await page.locator('[data-test="firstName"]').fill('Jane');
    await page.locator('[data-test="lastName"]').fill('Smith');
    await page.locator('[data-test="postalCode"]').fill('98765');
    await page.locator('[data-test="continue"]').click();
    // STEP 5: Checkout overview (AC3)
    await expect(page).toHaveURL(/.*\/checkout-step-two\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');
    await expect(page.locator('[data-test="payment-info-value"]')).toContainText('SauceCard #31337');
    await expect(page.locator('[data-test="shipping-info-value"]')).toContainText('Free Pony Express Delivery!');
    await expect(page.locator('[data-test="subtotal-label"]')).toContainText('Item total: $39.98');
    await expect(page.locator('[data-test="total-label"]')).toContainText('Total: $43.18');
    // STEP 6: Complete order (AC4)
    await page.locator('[data-test="finish"]').click();
    await expect(page).toHaveURL(/.*\/checkout-complete\.html/);
    await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
    // STEP 7: Return home
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(page.locator('.shopping_cart_badge')).not.toBeVisible();
  });
});
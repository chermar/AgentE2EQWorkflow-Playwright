// spec: specs/saucedemo-checkout-test-plan.md - AC3: Order Overview
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';

test.describe('Checkout Overview Tests - AC3', () => {
  test.beforeEach(async ({ page }) => {
    // Login, add items to cart, and proceed through checkout info to get to overview
    // Increased timeout for slow/flaky network conditions
    await page.goto(BASE_URL, { timeout: 60000 });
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
  });

  test('Overview page header and structure is correct', async ({ page }) => {
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');
    await expect(page.locator('.cart_quantity_label')).toBeVisible();
    await expect(page.locator('.cart_desc_label')).toBeVisible();
  });

  test('Overview shows all cart items with prices', async ({ page }) => {
    await expect(page.locator('[data-test="item-4-title-link"]')).toContainText('Sauce Labs Backpack');
    await expect(page.locator('[data-test="item-0-title-link"]')).toContainText('Sauce Labs Bike Light');
    await expect(page.locator('.inventory_item_price').first()).toBeVisible();
  });

  test('Payment information section shows SauceCard #31337', async ({ page }) => {
    await expect(page.locator('[data-test="payment-info-label"]')).toContainText('Payment Information');
    await expect(page.locator('[data-test="payment-info-value"]')).toContainText('SauceCard #31337');
  });

  test('Shipping info shows Free Pony Express Delivery', async ({ page }) => {
    await expect(page.locator('[data-test="shipping-info-label"]')).toContainText('Shipping Information');
    await expect(page.locator('[data-test="shipping-info-value"]')).toContainText('Free Pony Express Delivery!');
  });

  test('Price calculations are correct - subtotal, tax, total', async ({ page }) => {
    await expect(page.locator('[data-test="subtotal-label"]')).toContainText('Item total: $39.98');
    await expect(page.locator('[data-test="tax-label"]')).toContainText('Tax: $3.20');
    await expect(page.locator('[data-test="total-label"]')).toContainText('Total: $43.18');
  });

  test('Cancel and Finish buttons are available', async ({ page }) => {
    await expect(page.locator('[data-test="cancel"]')).toBeVisible();
    await expect(page.locator('[data-test="cancel"]')).toBeEnabled();
    await expect(page.locator('[data-test="finish"]')).toBeVisible();
    await expect(page.locator('[data-test="finish"]')).toBeEnabled();
  });

  test('Cancel from overview returns to inventory with items preserved', async ({ page }) => {
    // HEAL: SauceDemo Cancel button on checkout-step-two navigates to inventory.html, not cart.html
    await page.locator('[data-test="cancel"]').click();
    await expect(page).toHaveURL(/.*\/inventory\.html/);
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
    await expect(page.locator('[data-test="remove-sauce-labs-bike-light"]')).toBeVisible();
  });
});
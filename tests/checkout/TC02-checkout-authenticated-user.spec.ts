import { test, expect } from '@playwright/test';
import { BILLING_ADDRESS, PAYMENT_METHOD, customerCredentials } from '../../src/data/customer';
import { DEFAULT_QUANTITY, SEARCH_TERM } from '../../src/data/products';
import { CartPage } from '../../src/pages/CartPage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';
import { HomePage } from '../../src/pages/HomePage';
import { LoginPage } from '../../src/pages/LoginPage';
import { ProductPage } from '../../src/pages/ProductPage';

// Requirement 2 — Checkout (see SUBMISSION.md → Exercise 1.1, TC02).
//
// AI-ADJUSTMENT: (1) the AI plan assumed one "Confirm" click after choosing the payment method; the
// real flow is "Check payment" (shows "Payment was successful") and then "Confirm" (places the
// order). (2) The address form is not stable: `/users/me` can resolve twice and each time resets it
// (clearing country and house number), and `/postcode-lookup` overwrites street/city/state. Typing
// street/city/state by hand, or waiting for the profile once, still failed 2 of 3 runs (one got a
// 422 on the order). I now fill only country, postal code and house number, wait for the lookup,
// and retry the entry with `toPass` until the form holds. (3) The order confirmation has no
// `data-test`: located by its text with the invoice pattern. (4) First in-stock product.

test.describe('Checkout', () => {
  test('TC02 - authenticated user can complete the checkout', async ({ page }) => {
    const { email, password } = customerCredentials();
    const login = new LoginPage(page);
    const home = new HomePage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    let productName = '';
    let unitPrice = '';

    await test.step('Precondition: user is authenticated', async () => {
      await login.goto();
      await expect(login.loginButton).toBeVisible();
      await login.login(email, password);
      await expect(page).toHaveURL(/\/account$/);
      await expect(login.accountTitle).toHaveText('My account');
    });

    await test.step('Add a product to the cart', async () => {
      await home.goto();
      await home.search(SEARCH_TERM);
      await expect(home.searchTerm).toHaveText(SEARCH_TERM);
      await expect(home.availableProducts.first()).toBeVisible();
      await home.openFirstAvailableProduct();
      await expect(page).toHaveURL(/\/product\/[0-9A-Z]{26}$/);
      await expect(product.unitPrice).toHaveText(/^\d+\.\d{2}$/);
      productName = (await product.name.innerText()).trim();
      unitPrice = (await product.unitPrice.innerText()).trim();
      await product.addToCart();
      await expect(cart.headerCount).toHaveText(DEFAULT_QUANTITY);
    });

    await test.step('Cart: the product, quantity and price are correct', async () => {
      await cart.open();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(cart.productTitle).toHaveText(productName);
      await expect(cart.productQuantity).toHaveValue(DEFAULT_QUANTITY);
      await expect(cart.productPrice).toHaveText(`$${unitPrice}`);
      await expect(cart.cartTotal).toHaveText(`$${unitPrice}`);
      await cart.proceedToCheckoutButton.click();
    });

    await test.step('Sign in step: the session is recognized', async () => {
      await expect(checkout.signedInMessage).toBeVisible();
      await checkout.proceedFromSignIn.click();
    });

    await test.step('Billing address step', async () => {
      await expect(checkout.country).toBeVisible();
      // The customer profile (`GET /users/me`) can resolve more than once and each time it resets
      // this form, which clears country and house number at an unpredictable moment. There is no UI
      // signal for "profile finished loading", so the entry is retried until the form is stable.
      await expect(async () => {
        const address = await checkout.fillBillingAddress(BILLING_ADDRESS);
        await expect(checkout.country).toHaveValue(BILLING_ADDRESS.countryCode, { timeout: 5_000 });
        await expect(checkout.houseNumber).toHaveValue(BILLING_ADDRESS.houseNumber, { timeout: 5_000 });
        await expect(checkout.street).toHaveValue(address.street, { timeout: 5_000 });
        await expect(checkout.city).toHaveValue(address.city, { timeout: 5_000 });
        await expect(checkout.state).toHaveValue(address.state, { timeout: 5_000 });
        await expect(checkout.proceedFromAddress).toBeEnabled({ timeout: 5_000 });
      }).toPass({ timeout: 60_000 });
      await checkout.proceedFromAddress.click();
    });

    await test.step('Payment step: pay with cash on delivery', async () => {
      await expect(checkout.paymentMethod).toBeVisible();
      await checkout.paymentMethod.selectOption(PAYMENT_METHOD);
      await expect(checkout.finishButton).toHaveText('Check payment');
      await checkout.finishButton.click();
      await expect(checkout.paymentSuccessMessage).toHaveText('Payment was successful');
    });

    await test.step('Confirm the order and validate the confirmation', async () => {
      await expect(checkout.finishButton).toHaveText('Confirm');
      await checkout.finishButton.click();
      await expect(checkout.orderConfirmation).toBeVisible();
      // the cart is emptied after the order
      await expect(cart.headerCount).toHaveCount(0);
    });
  });
});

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
// order). (2) The AI filled street/city/state by hand, but the page overwrites them with an address
// lookup (`/postcode-lookup`) after the house number; that race made the order fail with a 422 in
// some runs. I now fill only country, postal code and house number, wait for the lookup response
// and check the page shows it. (3) The order confirmation has no `data-test`, so I located it by
// its text with the invoice pattern. (4) Same first-result problem as TC01: first in-stock product.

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
      const address = await checkout.fillBillingAddress(BILLING_ADDRESS);
      // the page must show the looked-up address before continuing (otherwise the order is rejected)
      await expect(checkout.street).toHaveValue(address.street);
      await expect(checkout.city).toHaveValue(address.city);
      await expect(checkout.state).toHaveValue(address.state);
      await expect(checkout.proceedFromAddress).toBeEnabled();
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

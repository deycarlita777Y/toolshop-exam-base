import { test, expect } from '@playwright/test';
import { DEFAULT_QUANTITY, SEARCH_TERM } from '../../src/data/products';
import { CartPage } from '../../src/pages/CartPage';
import { HomePage } from '../../src/pages/HomePage';
import { ProductPage } from '../../src/pages/ProductPage';

// Requirement 1 — Search and cart (see SUBMISSION.md → Exercise 1.1, TC01).
//
// AI-ADJUSTMENT: the AI suggestion opened `.card.first()` after the search. I replaced it because
// the first result can be "Out of stock" (its "Add to cart" button is disabled) and the list can
// still be unfiltered when read; I now wait for the search response and pick the first card that is
// not out of stock. The expected name and price are read from the product page at runtime
// (stock and prices change), instead of hardcoding them. I also confirmed every `data-test`
// value against the live site, since two of the names the AI proposed did not exist.

test.describe('Cart', () => {
  test('TC01 - user can search a product and add it to the cart', async ({ page }) => {
    const home = new HomePage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);
    let productName = '';
    let unitPrice = '';

    await test.step('Precondition: home page is loaded', async () => {
      await home.goto();
      await expect(page).toHaveURL('/');
      await expect(home.searchInput).toBeVisible();
      await expect(home.productNames.first()).toBeVisible();
    });

    await test.step('Search for the product', async () => {
      await home.search(SEARCH_TERM);
      await expect(home.searchTerm).toHaveText(SEARCH_TERM);
      await expect(home.resultCount).toContainText(SEARCH_TERM);
      await expect(home.availableProducts.first()).toBeVisible();
      // Every result matches the search term (the list is filtered, not the full catalog).
      for (const name of await home.productNames.allInnerTexts()) {
        expect(name).toContain(SEARCH_TERM);
      }
    });

    await test.step('Open the product detail and record its name and price', async () => {
      await home.openFirstAvailableProduct();
      await expect(page).toHaveURL(/\/product\/[0-9A-Z]{26}$/);
      await expect(product.name).toContainText(SEARCH_TERM);
      await expect(product.unitPrice).toHaveText(/^\d+\.\d{2}$/);
      productName = (await product.name.innerText()).trim();
      unitPrice = (await product.unitPrice.innerText()).trim();
    });

    await test.step('Add the product to the cart', async () => {
      await expect(product.quantityInput).toHaveValue(DEFAULT_QUANTITY);
      await product.addToCart();
      await expect(product.cartAddedAlert).toContainText('Product added to shopping cart');
      await expect(cart.headerCount).toHaveText(DEFAULT_QUANTITY);
    });

    await test.step('Open the cart', async () => {
      await cart.open();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(cart.productTitle).toBeVisible();
    });

    await test.step('Validate product, quantity and price in the cart', async () => {
      await expect(cart.productTitle).toHaveCount(1);
      await expect(cart.productTitle).toHaveText(productName);
      await expect(cart.productQuantity).toHaveValue(DEFAULT_QUANTITY);
      await expect(cart.productPrice).toHaveText(`$${unitPrice}`);
      // quantity is 1, so the line total and the cart total equal the unit price
      await expect(cart.linePrice).toHaveText(`$${unitPrice}`);
      await expect(cart.cartTotal).toHaveText(`$${unitPrice}`);
    });
  });
});

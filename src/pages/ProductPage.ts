import { type Locator, type Page } from '@playwright/test';

/** Product detail page. Contains locators and actions only, no assertions. */
export class ProductPage {
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly cartAddedAlert: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.unitPrice = page.getByTestId('unit-price');
    this.quantityInput = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.cartAddedAlert = page.getByRole('alert');
  }

  /**
   * Adding to the cart triggers two sequential API calls: `POST /carts` (creates the cart) and
   * `POST /carts/{id}` (adds the item). Waiting for the second one synchronizes on the network,
   * so the UI assertions that follow do not race against a slow API.
   */
  async addToCart(): Promise<void> {
    const itemAdded = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        /\/carts\/[^/]+$/.test(new URL(response.url()).pathname) &&
        response.ok(),
    );
    await this.addToCartButton.click();
    await itemAdded;
  }
}

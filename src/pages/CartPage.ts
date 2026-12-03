import { type Locator, type Page } from '@playwright/test';

/** Header cart link plus the cart step of the checkout page. Locators and actions only. */
export class CartPage {
  /** Cart counter shown in the header. */
  readonly headerCount: Locator;
  readonly cartLink: Locator;
  readonly productTitle: Locator;
  readonly productQuantity: Locator;
  readonly productPrice: Locator;
  readonly linePrice: Locator;
  readonly cartTotal: Locator;
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId('nav-cart');
    this.headerCount = page.getByTestId('cart-quantity');
    this.productTitle = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.productPrice = page.getByTestId('product-price');
    this.linePrice = page.getByTestId('line-price');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceedToCheckoutButton = page.getByTestId('proceed-1');
  }

  async open(): Promise<void> {
    await this.cartLink.click();
  }
}

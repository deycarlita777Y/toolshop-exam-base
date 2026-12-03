import { type Locator, type Page } from '@playwright/test';

export interface BillingAddress {
  street: string;
  city: string;
  state: string;
  countryCode: string;
  postalCode: string;
  houseNumber: string;
}

/**
 * Checkout steps after the cart (sign in, billing address, payment). Toolshop renders them all on
 * `/checkout`. Locators and actions only, no assertions.
 */
export class CheckoutPage {
  readonly signedInMessage: Locator;
  readonly proceedFromSignIn: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly proceedFromAddress: Locator;
  readonly paymentMethod: Locator;
  /** One button for two steps: "Check payment" first, then "Confirm". */
  readonly finishButton: Locator;
  readonly paymentSuccessMessage: Locator;
  /** The order confirmation has no `data-test`, so it is located by its text. */
  readonly orderConfirmation: Locator;

  constructor(page: Page) {
    this.signedInMessage = page.getByText(/you are already logged in/);
    this.proceedFromSignIn = page.getByTestId('proceed-2');
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
    this.state = page.getByTestId('state');
    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.proceedFromAddress = page.getByTestId('proceed-3');
    this.paymentMethod = page.getByTestId('payment-method');
    this.finishButton = page.getByTestId('finish');
    this.paymentSuccessMessage = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.getByText(/Thanks for your order! Your invoice number is INV-\d+/);
  }

  async fillBillingAddress(address: BillingAddress): Promise<void> {
    await this.country.selectOption(address.countryCode);
    await this.street.fill(address.street);
    await this.city.fill(address.city);
    await this.state.fill(address.state);
    await this.postalCode.fill(address.postalCode);
    await this.houseNumber.fill(address.houseNumber);
  }
}

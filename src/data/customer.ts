// Credentials come from the environment (.env, loaded by playwright.config.ts). Never hardcode them.
export function customerCredentials(): { email: string; password: string } {
  const email = process.env.CUSTOMER_EMAIL;
  const password = process.env.CUSTOMER_PASSWORD;
  if (!email || !password) {
    throw new Error('CUSTOMER_EMAIL and CUSTOMER_PASSWORD must be set (copy .env.example to .env).');
  }
  return { email, password };
}

// Billing address used in the checkout. Street and city are pre-filled from the customer profile,
// but they are filled explicitly so the test does not depend on the profile content.
export const BILLING_ADDRESS = {
  street: 'Test street 98',
  city: 'Vienna',
  state: 'Vienna',
  countryCode: 'AT',
  postalCode: '1010',
  houseNumber: '98',
} as const;

export const PAYMENT_METHOD = 'cash-on-delivery';

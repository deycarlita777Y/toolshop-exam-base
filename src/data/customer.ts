// Credentials come from the environment (.env, loaded by playwright.config.ts). Never hardcode them.
export function customerCredentials(): { email: string; password: string } {
  const email = process.env.CUSTOMER_EMAIL;
  const password = process.env.CUSTOMER_PASSWORD;
  if (!email || !password) {
    throw new Error('CUSTOMER_EMAIL and CUSTOMER_PASSWORD must be set (copy .env.example to .env).');
  }
  return { email, password };
}

// Billing address input. Toolshop looks the address up from these three values
// (`GET /postcode-lookup`) and fills street, city and state itself, so those are not set here.
export const BILLING_ADDRESS = {
  countryCode: 'AT',
  postalCode: '1010',
  houseNumber: '98',
} as const;

export const PAYMENT_METHOD = 'cash-on-delivery';

import { type Locator, type Page } from '@playwright/test';

/** Login page and the "My account" page it leads to. Locators and actions only, no assertions. */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly accountTitle: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-submit');
    this.accountTitle = page.getByTestId('page-title');
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    // The login API can take 10+ s under load: synchronize on its response, not on a fixed wait.
    const loginResponse = this.page.waitForResponse(
      (response) => response.url().includes('/users/login') && response.ok(),
    );
    await this.loginButton.click();
    await loginResponse;
  }
}

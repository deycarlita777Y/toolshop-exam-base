import { type Locator, type Page } from '@playwright/test';

/** Home page: product catalog and search. Contains locators and actions only, no assertions. */
export class HomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchTerm: Locator;
  readonly resultCount: Locator;
  readonly productNames: Locator;
  /** Product cards that are NOT marked "Out of stock" (their "Add to cart" button is disabled). */
  readonly availableProducts: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.searchTerm = page.getByTestId('search-term');
    this.resultCount = page.getByTestId('search-result-count');
    this.productNames = page.getByTestId('product-name');
    // Card test ids look like "product-<ULID>"; the regex excludes "product-name", "product-price"...
    this.availableProducts = page
      .getByTestId(/^product-[0-9A-Z]{26}$/)
      .filter({ hasNot: page.getByTestId('out-of-stock') });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /** Searches and waits for the search API response, so callers never read an unfiltered list. */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    const searchResponse = this.page.waitForResponse(
      (response) => response.url().includes('/products/search') && response.ok(),
    );
    await this.searchButton.click();
    await searchResponse;
  }

  async openFirstAvailableProduct(): Promise<void> {
    await this.availableProducts.first().click();
  }
}

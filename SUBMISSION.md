# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | Pena Carla |
| Date | 2026-12-03 |
| Branch | `exam/pena-carla` |
| Pull Request | `<URL of the PR to anaelince/toolshop-exam-base>` |
| AI tool(s) used | Claude |
| Guide prompt used | `<none / Guide Prompt 1 / Guide Prompt 2 / both>` |

> Complete **every** section. Delete the `<...>` placeholder text.
> Anything not in this file or in the repository is not graded.

---

## Exercise 1 — Test analysis and design (45%)

### 1.1 Test case design (20%)

At least 2 TCs: one per requirement. Copy the block for each TC.

#### TC01 — User can search a product and add it to the cart

| Field | Content |
|---|---|
| Requirement | REQ-1 Search and cart |
| Objective | Verify that a user can find a product through the search box, add it to the cart, and that the cart shows the correct product, quantity and unit/total price. It protects the core purchase entry point: a wrong item, quantity or price in the cart would break the whole sale. |
| Type | Positive |
| Preconditions | Toolshop is reachable at `BASE_URL`. Browser session is clean (no login, empty cart). Product "Pliers" exists in the catalog. |
| Test data | Search term: `Pliers`. Quantity: `1` (default). Product: first in-stock result (stock changes). Expected name and unit price: read at runtime from the product detail page (`data-test="product-name"` / `data-test="unit-price"`) and compared with the cart, so the test does not hardcode a price that may change. |
| Postconditions | Cart (browser-local session) contains 1 product. No server-side data to clean up for an anonymous user. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open the home page (`/`). | Home page is loaded: product grid and search box are visible. |
| 2 | Type `Pliers` in the search box and click Search. | The results list shows only products whose name contains "Pliers"; at least 1 result card is visible. |
| 3 | Click the first "Pliers" product card that is not marked "Out of stock". | Product detail page opens; name and unit price are visible. Record both values. |
| 4 | Click "Add to cart". | A confirmation message ("Product added to shopping cart") appears and the cart icon counter shows `1`. |
| 5 | Click the cart icon. | Cart page opens (URL contains `/checkout`); the cart table is visible. |
| 6 | Check the cart line. | Exactly 1 line; product name equals the one recorded in step 3; quantity is `1`; unit price equals the recorded price; line total and cart total equal unit price × 1. |

#### TC02 — Authenticated user completes the checkout

| Field | Content |
|---|---|
| Requirement | REQ-2 Checkout |
| Objective | Verify that a registered user can go through the whole purchase flow (cart → sign in/address → payment → confirmation) and receives an order confirmation. It validates the revenue-critical end-to-end flow. |
| Type | Positive (happy path) |
| Preconditions | Toolshop is reachable. A valid customer account exists (`CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD` from `.env`; not written in code). User is logged in and the cart is empty. |
| Test data | Credentials: `process.env.CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD`. Product: "Pliers", quantity 1. Billing address: use the one stored in the customer profile, or fill the required fields (street, city, state, country, postcode) with valid values if empty. Payment method: Cash on Delivery (no card data needed; alternatives: credit card with a valid test card). |
| Postconditions | An order is created for the test customer (it cannot be removed through the UI; document it as accepted residual data). Cart is empty after confirmation. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/auth/login`, enter the credentials and click Login. | URL changes to the account page (`/account`); page title "My account" and the user name in the menu are visible. |
| 2 | Go to the home page, search `Pliers`, open the first result and click "Add to cart". | Cart counter shows `1`. |
| 3 | Open the cart and click "Proceed to checkout". | Cart step shows the product with quantity 1 and its price; the next step is enabled. |
| 4 | In the sign-in step, confirm the logged-in message, then click "Proceed to checkout". | Message "Hello <user name>, you are already logged in" is visible; address step opens. |
| 5 | Fill/confirm the billing address and click "Proceed to checkout". | No validation errors; payment step opens. |
| 6 | Select the payment method "Cash on Delivery" and click Confirm. | Message "Payment was successful" is displayed. |
| 7 | Click "Confirm" to place the order. | Order confirmation is shown with a message "Thanks for your order! Your invoice number is INV-…" (non-empty invoice number); cart counter is no longer shown / is `0`. |

**Optional TC03 (negative/edge, if time permits):** search for a term with no results (e.g. `zzzxxx`) → expect the "There are no products found" message and zero product cards; no product can be added to the cart.

### 1.2 Initial script audit (25%)

List **each** problem separately. Categories: Selector · Synchronization · Assertion · Coverage · Configuration · Structure/Maintainability.

| ID | Line(s) | Category | Problem found | Why it can make the test fail (risk) | Severity (High/Medium/Low) |
|---|---|---|---|---|---|
| P01 | 7 | Configuration | `page.goto('https://practicesoftwaretesting.com/')` hardcodes the full URL and ignores the `baseURL` defined in `playwright.config.ts` / `.env`. | Switching environment (staging, local, another domain) requires editing every test; the config and the test can silently point to different sites. | Medium |
| P02 | 9 | Selector | `locator('input.form-control')` relies on a generic Bootstrap styling class. | The class is shared by other inputs/selects; if more than one element matches, `fill()` fails with a strict mode violation, and any CSS refactor breaks it. Use `getByPlaceholder` / `getByTestId('search-query')`. | High |
| P03 | 10 | Selector | `locator('button.btn-secondary')` relies on a styling class to find the search button. | A theme or class change, or another `btn-secondary` button on the page, makes it click the wrong element or fail on strict mode. Use `getByTestId('search-submit')` or `getByRole('button', { name: 'Search' })`. | High — **confirmed**: fails with a strict mode violation (2 elements: `Filters` and `Search` buttons) |
| P04 | 12 | Synchronization | `waitForTimeout(3000)` as a fixed wait after the search. | Too short on a slow network/server (test fails because results are not filtered yet); too long otherwise (wastes 3 s per run). Wait for the results to be rendered (`expect(card).toHaveCount(...)`) or for the search response (`waitForResponse`). | High |
| P05 | 14 | Selector / Assertion | `locator('.card').first().click()` takes whichever card is first; it never checks that it is a "Pliers" product. | If the list has not been refreshed yet, it clicks a product from the unfiltered catalog; if catalog order or search relevance changes, it opens another product and the test still "passes" or fails randomly. Locate the card by name (`getByRole('link', { name: /Pliers/ })` / `getByTestId('product-name')`). | High |
| P06 | 16 | Synchronization | `waitForTimeout(2000)` after opening the product. | Same flakiness as P04; the product page may not be rendered yet, or the wait is wasted. Assert the product detail is visible (name/price) instead. | High |
| P07 | 18 | Selector | `locator('#btn-add-to-cart')` relies on an element `id` that is not a test hook and is not preceded by any check that the page/button is ready. | If developers rename the id the test breaks; Toolshop exposes `data-test="add-to-cart"` for this purpose. Use `getByTestId('add-to-cart')` or `getByRole('button', { name: 'Add to cart' })`. | Medium |
| P08 | 20 | Synchronization | `waitForTimeout(2000)` after clicking "Add to cart". | The cart counter is updated after an asynchronous request; with a slow response the read in line 22 happens too early and gets an empty/`0` value. Replace with an auto-retrying assertion on the counter or the "Product added to shopping cart" message. | High |
| P09 | 22–23 | Assertion | `expect(await locator.textContent()).toBe('1')` reads the text once and then asserts: it is not web-first and does not retry. `textContent()` can also include whitespace. | If the counter is not updated yet, the value is read once and the test fails immediately; this is the main source of intermittent failures. Use `await expect(page.getByTestId('cart-quantity')).toHaveText('1')`. | High |
| P10 | 22 | Selector | `locator('#lblCartCount')` uses an id for the counter. | Same fragility as P07; a UI change renames or moves the element. Use `getByTestId('cart-quantity')`. | Medium |
| P11 | 22–23 | Coverage | The only assertion is the cart icon counter = `1`. It does not validate the product name, quantity or price in the cart, which is exactly what REQ-1 demands. | The test passes even if the wrong product, wrong price or wrong quantity is in the cart (false positive); the requirement is not really verified. | High |
| P12 | 7–23 | Coverage | There are no checks after navigations (home loaded, results shown, detail page opened) and the cart page is never opened. | When a step fails silently, the error appears several steps later in an unrelated place, which makes failures hard to diagnose. | Medium |
| P13 | whole file | Coverage | REQ-2 (checkout for an authenticated user) is not covered, and there are no negative/edge scenarios (no results, quantity > 1). | A regression in login, address, payment or order confirmation goes undetected. | High |
| P14 | 6–23 | Structure / Maintainability | Vague test name, no `test.step`, no Page Objects, search term `'Pliers'` and URL hardcoded in the body. | Hard to read in the report and to reuse; any UI change must be fixed in every test. | Low |
| P15 | `playwright.config.ts` | Configuration | `testIdAttribute` is not set to `data-test`, so `getByTestId` cannot be used with Toolshop; `trace: 'on-first-retry'` with `retries: 0` locally means no trace is ever collected when a test fails on a developer machine. | Without the right test id attribute the team falls back to CSS selectors (P02, P03, P07, P10); without traces, local failures are hard to debug. | Medium |

**Result of running the initial script** (`npm run test:legacy`):

```text
1 failed (3.1 s) — tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart

Error: locator.click: Error: strict mode violation: locator('button.btn-secondary') resolved to 2 elements:
    1) <button type="button" data-test="filters" ... class="btn btn-secondary d-block d-md-none btn-block mb-3">…</button>
    2) <button type="submit" data-test="search-submit" class="btn btn-secondary">Search </button>

  10 |   await page.locator('button.btn-secondary').click();
```

The failure is at line 10 (P03): the `Filters` button (visible in narrow viewports) and the `Search`
button share the `btn-secondary` class. Line 9 (`input.form-control`) did pass in this run, so P02
remains a risk and not an observed failure. Note: the run used the locally installed Chrome
(`channel: 'chrome'`, temporary config not committed) because `npx playwright install chromium`
failed with `unable to get local issuer certificate` (corporate TLS inspection).

---

## Exercise 2 — Strategy and implementation (55%)

### 2.1 Solution proposal (20%)

One row per problem in table 1.2 (same ID).

| ID | Recommended technical solution | Playwright API / technique | Where it is applied (file:line) |
|---|---|---|---|
| P01 | Navigate with a relative path so the environment is controlled only by `BASE_URL` in `.env` / `baseURL` in the config. Assert the page loaded right after. | `page.goto('/')`, `await expect(page).toHaveURL(...)`, `baseURL` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:25-26`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:41` |
| P02 | Locate the search box by its test id (or placeholder), not by a styling class. | `getByTestId('search-query')` / `getByPlaceholder('Search')` | `src/pages/HomePage.ts:14`, used at `tests/cart/TC01-search-and-add-to-cart.spec.ts:32` |
| P03 | Locate the search button by test id or accessible name; this removes the strict mode violation (`Filters` vs `Search`). | `getByTestId('search-submit')` / `getByRole('button', { name: 'Search' })` | `src/pages/HomePage.ts:15`, used at `tests/cart/TC01-search-and-add-to-cart.spec.ts:32` |
| P04 | Remove the fixed wait. Wait for the observable result: the search response, and/or the filtered cards being rendered. | `page.waitForResponse(...)` started before the click, `await expect(page.getByTestId('product-name').first()).toContainText('Pliers')` | `src/pages/HomePage.ts:30-37` (`waitForResponse`), `tests/cart/TC01-search-and-add-to-cart.spec.ts:33-35` |
| P05 | Select the product by name instead of "first card": filter the card by the product name and assert the list only contains matching products. | `page.getByRole('link', { name: /Pliers/ })` / `getByTestId('product-name').filter({ hasText: 'Pliers' })` | `src/pages/HomePage.ts:20-22` (cards with stock), `tests/cart/TC01-search-and-add-to-cart.spec.ts:35-43` |
| P06 | Remove the fixed wait. Assert that the product detail page is ready (name and price visible) before interacting. | `await expect(page.getByTestId('product-name')).toBeVisible()`, `toHaveURL(/\/product\//)` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:44-48` |
| P07 | Use the test id / accessible name for the button. Playwright auto-waits for it to be visible, enabled and stable before the click. | `getByTestId('add-to-cart')` | `src/pages/ProductPage.ts:15`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:53`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:50` |
| P08 | Remove the fixed wait. Assert the confirmation toast and the counter with auto-retrying assertions. | `await expect(page.getByTestId('cart-quantity')).toHaveText('1')`; optional toast assertion | `src/pages/ProductPage.ts:24-33` (`waitForResponse`), `tests/cart/TC01-search-and-add-to-cart.spec.ts:54-55` |
| P09 | Replace the one-shot read with a web-first assertion that retries until the timeout. | `await expect(locator).toHaveText('1')` (never `expect(await locator.textContent())`) | all assertions in `tests/cart/TC01-search-and-add-to-cart.spec.ts:26-71`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:34-99` |
| P10 | Use the test id for the counter. | `getByTestId('cart-quantity')` | `src/pages/CartPage.ts:17`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:55` |
| P11 | Open the cart and validate product name, quantity, unit price and total. The expected price is read from the product detail page at runtime (not hardcoded) and compared with the cart; total = unit price × quantity. | `getByTestId('product-title')`, `getByTestId('product-quantity')`, `getByTestId('product-price')`, `getByTestId('line-price')`, `toHaveText` / `toHaveValue` | `src/pages/CartPage.ts:18-22`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:64-71` |
| P12 | Wrap steps in `test.step` and add an assertion after every navigation (URL, heading or key element visible). | `test.step`, `toHaveURL`, `toBeVisible` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:24-71`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:32-100` |
| P13 | Implement TC02 (login → add product → cart → address → payment → confirmation) with an assertion at each step. Optional: a negative search test. | `getByTestId` locators, `toHaveURL`, `toBeVisible`, `toContainText` for the confirmation message | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` |
| P14 | Descriptive test names (`TC01 - ...`), steps, constants in a small data file, and a Page Object only where it removes duplication (search + add to cart is shared by TC01 and TC02). | `test.step`, `src/data/`, `src/pages/` | `src/pages/*.ts`, `src/data/products.ts`, `tests/cart/TC01-search-and-add-to-cart.spec.ts:17-22` |
| P15 | Set the test id attribute and keep traces for failed tests. **Done** in commit `530c5ee`. | `use.testIdAttribute: 'data-test'`, `use.trace: 'retain-on-failure'` | `playwright.config.ts:22-23` |

> TC01 locators were verified against the live page (`data-test` values of the search, product, cart
> and counter elements); TC02 was verified by running it (see execution evidence).

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- **Locators:** `getByTestId` first (Toolshop provides `data-test`), `getByRole` when an accessible name exists; CSS only if nothing else works, and with a comment. This addresses P02, P03, P07, P10.
- **Synchronization:** no `waitForTimeout`. Use web-first assertions and `waitForResponse` registered before the click, both for the search (`HomePage.search`) and for adding to the cart (`ProductPage.addToCart`, which waits for the second API call `POST /carts/{id}`). This addresses P04, P06, P08, P09.
- **Dynamic data:** Toolshop stock changes (a product can be "Out of stock" with a disabled button), so TC01 picks the first in-stock result and reads its name and price at runtime instead of fixing a product.
- **Timeouts:** `expect.timeout` is 15 s because adding to the cart takes about 5 s (two sequential requests), which made the default 5 s fail in 3 of 4 runs during implementation.
- **Browser:** `BROWSER_CHANNEL=chrome` in `.env` (optional) uses the installed Chrome, because the Chromium download failed with a corporate TLS certificate error. Default remains bundled Chromium.
- **Credentials and data:** credentials come from `process.env.CUSTOMER_EMAIL` / `CUSTOMER_PASSWORD` (loaded by `dotenv` in the config); the expected price is read from the product page at runtime. Nothing sensitive or volatile is hardcoded.
- **Independence:** each spec logs in and builds its own cart, so it can run alone and in parallel. TC02 creates an order for the shared customer; this is accepted residual data and documented in the TC postconditions.
- **Structure:** specs in `tests/cart` and `tests/checkout` (as the base project requires); shared Page Objects in `src/pages/` without assertions; test data in `src/data/`.
- **Config:** `testIdAttribute: 'data-test'` and `trace: 'retain-on-failure'` (retries are 0 locally, so the previous `on-first-retry` never produced a trace).

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | passes (5 of 5 runs, 2 workers) |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | passes (run together with TC01, 2 workers) |

**Implementation checklist** (mark with `x`):

- [x] No `waitForTimeout` in my code (TC01 and TC02)
- [x] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment) (TC01 and TC02)
- [x] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())` (TC01 and TC02)
- [x] TC01 validates **product, quantity and price** in the cart
- [x] TC02 reaches the **order confirmation** and validates it
- [x] After every navigation I assert that the page loaded
- [x] Credentials read from `.env` / `process.env`, not written in code
- [x] Tests are independent (each one can run on its own)
- [x] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

TC01 and TC02 executed together (2026-12-03):

```text
> npx playwright test tests/cart tests/checkout

Running 2 tests using 2 workers

  ok 1 [chromium] › tests\cart\TC01-search-and-add-to-cart.spec.ts:16:3 › Cart › TC01 - user can search a product and add it to the cart (21.1s)
  ok 2 [chromium] › tests\checkout\TC02-checkout-authenticated-user.spec.ts:22:3 › Checkout › TC02 - authenticated user can complete the checkout (40.2s)

  2 passed (41.5s)
```

`npm run typecheck`: no errors.

HTML report: screenshot in `evidence/report.png` — [x] included

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | Open the first result card after the search (`.card.first()`-style selection, no check of the card). | The first card can be "Out of stock": its "Add to cart" button is disabled and the click hung until timeout. The list could also be read before the search filtered it. | Wait for the search response, then open the first card that has no "Out of stock" badge; assert every result contains the search term. |
| 2 | Assert the cart toast and counter right after clicking "Add to cart" with the default 5 s timeout. | "Add to cart" runs two sequential slow API calls (about 5 s); the test failed in 3 of 4 runs. | Wait for the second response (`POST /carts/{id}`) in `ProductPage.addToCart()` and set `expect.timeout` to 15 s (5 of 5 runs passed afterwards). |
| 3 | Compare the cart with a fixed product name and price. | Stock and prices change on the shared site, so fixed values break over time. | Read the name and unit price from the product detail page at runtime and compare them with the cart. |

<!-- If you did not use AI, write: "No AI was used." -->

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer: Before a `click()` Playwright checks that the element is attached to the DOM, visible,
> stable (not animating, same position in two consecutive frames), enabled, and receives events
> (no other element covers it at the click point). If a check fails it retries until the timeout.
> Because the wait is tied to the real state of the element, a fixed pause like the
> `waitForTimeout(2000)` before `#btn-add-to-cart` (P06) adds nothing: it is too short when the
> page is slow and wasted time when it is fast.

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer: The first reads the text once, as a plain string, and then compares it: if the counter
> has not been updated yet it gets `''` or `'0'` and fails immediately, with no retry (P09). The
> second is a web-first assertion: it re-evaluates the locator and the condition until it is true
> or the `expect` timeout expires. It is the one that reduces flakiness, because it tolerates the
> asynchronous cart update (about 5 s in Toolshop) without fixed waits.

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer: 1) `getByRole('button', { name: 'Add to cart' })`: it mirrors what the user and assistive
> technology perceive, and it also checks accessibility. 2) `getByTestId('add-to-cart')`: very
> stable because it is a dedicated hook (`data-test`), but it is invisible to the user and does not
> verify the accessible name; it is first choice when no good role/name exists. 3)
> `locator('.card').first()`: short, but depends on a styling class and on element order, and may
> pick the wrong item (P05). 4) `locator('//div[3]/button')`: tied to the exact DOM structure, so
> any layout change breaks it. CSS/XPath are acceptable only when no semantic locator exists (e.g.
> third-party widgets, a structural relationship that cannot be expressed otherwise), and with a
> comment explaining why.

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer: Playwright locators are strict: an action such as `click()` or `fill()` on a locator that
> matches more than one element throws instead of guessing which one. In the initial script,
> `locator('button.btn-secondary')` matched two buttons, `Filters` (visible in narrow viewports)
> and `Search`, so line 10 failed (P03). I fixed it by using a unique hook,
> `getByTestId('search-submit')`, in `HomePage`. `.first()` would hide the problem, not solve it.



**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer: A UI assertion is the default: it checks what the user sees and retries by itself (e.g.
> `toHaveURL(/checkout/)` after opening the cart). `waitForResponse` is for when the UI gives no
> reliable signal, or the signal appears before the data is final. In Toolshop, the product grid
> exists before the search is filtered, so `HomePage.search` registers `waitForResponse` before
> the click; and "Add to cart" runs two sequential API calls, so `ProductPage.addToCart` waits for
> `POST /carts/{id}` before the counter assertion. The response must be registered before the
> action, or it can be missed.

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer: A Page Object contains the locators of a page or component and the actions a user does
> on it (`search(term)`, `addToCart()`, `getLine()`), possibly returning values or locators. It
> should not contain assertions or test logic (the test decides what is expected), nor hidden
> test data. If the cart UI changes (e.g. `product-price` is renamed), only `CartPage.ts` is
> edited, instead of every spec that touches the cart (TC01 and TC02).

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer: Fixtures are declared once and injected only into the tests that ask for them, so they
> are lazy, composable (one fixture can depend on another), typed, and can be scoped per test or
> per worker. Setup and teardown live together in the same function (code before and after
> `use()`), unlike separate `beforeEach`/`afterEach` hooks that apply to the whole file. Useful
> example: a `cartWithProduct` fixture that creates a cart through the API, adds "Pliers", passes
> the cart id and product data to the test through `use()`, and afterwards deletes the cart. Another:
> a `loggedInPage` fixture that logs in once through the API and reuses the session.

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer: With the same account in parallel, tests share the server-side data of that user: one
> test can empty or modify the cart or the address while another is in checkout, producing random
> failures, and every run creates orders on the same customer. Mitigations: each test builds its
> own cart, uses separate accounts or isolated sessions, and avoids depending on previous state.
> Prices and credentials change by environment and over time (and credentials are secrets that
> would end up in git), so they are read from `.env` / `process.env`. The expected price is best
> taken from the source of truth, the product API (`GET /products/{id}`) or the product detail
> page at runtime, as TC01 does; a seeded/controlled dataset would be fully deterministic.

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer: Everything that is only a precondition can be done by API: log in (`POST /users/login`)
> and inject the token into the browser storage, create the cart and add the product
> (`POST /carts`, `POST /carts/{id}`), and read the expected price (`GET /products`). That avoids
> the slow, flaky UI steps (about 5 s for "Add to cart") and makes the test start directly at the
> cart. The checkout itself (cart, sign-in, address, payment, order confirmation with the invoice
> number) is what TC02 verifies, so it must stay in the UI; the API is for setup, not for the
> behavior under test.

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer: 1) Code that looks right but is fragile or wrong: the AI proposed opening the first
> result card, which can be "Out of stock" with a disabled button, and asserting right after
> "Add to cart" with the default timeout. I detected it by running the test several times (it
> failed in 3 of 4 runs), and fixed it by choosing the first in-stock card and waiting for
> `POST /carts/{id}`. 2) Hardcoded or invented data and false positives (fixed names/prices,
> weak assertions that always pass): I mitigated it by verifying locators against the live page,
> reading price and name at runtime, and documenting each change in the AI usage table and the
> `// AI-ADJUSTMENT:` comments. Also, no secrets are accepted in code: credentials come from `.env`.

---

## Final comments (optional)

`<known limitations, improvements you would make with more time, difficulties you faced>`

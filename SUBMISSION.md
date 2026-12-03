# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | `<full name>` |
| Date | `<YYYY-MM-DD>` |
| Branch | `exam/<lastname>-<firstname>` |
| Pull Request | `<URL of the PR to anaelince/toolshop-exam-base>` |
| AI tool(s) used | `<none / Claude / Copilot / ChatGPT / Kiro …>` |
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
| Test data | Search term: `Pliers`. Quantity: `1` (default). Expected name and unit price: read at runtime from the product detail page (`data-test="product-name"` / `data-test="unit-price"`) and compared with the cart, so the test does not hardcode a price that may change. |
| Postconditions | Cart (browser-local session) contains 1 product. No server-side data to clean up for an anonymous user. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open the home page (`/`). | Home page is loaded: product grid and search box are visible. |
| 2 | Type `Pliers` in the search box and click Search. | The results list shows only products whose name contains "Pliers"; at least 1 result card is visible. |
| 3 | Click the first "Pliers" product card. | Product detail page opens; name and unit price are visible. Record both values. |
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
| P01 | `<n>` | `<category>` | `<what is wrong>` | `<concrete consequence>` | `<...>` |
| P02 | | | | | |
| P03 | | | | | |
| P04 | | | | | |
| P05 | | | | | |
| P06 | | | | | |
| P07 | | | | | |
| P08 | | | | | |

**Result of running the initial script** (`npm run test:legacy`):

```text
<paste the output summary here: passed / failed, error message>
```

---

## Exercise 2 — Strategy and implementation (55%)

### 2.1 Solution proposal (20%)

One row per problem in table 1.2 (same ID).

| ID | Recommended technical solution | Playwright API / technique | Where it is applied (file:line) |
|---|---|---|---|
| P01 | `<how you solve it>` | `<e.g. getByPlaceholder, expect().toBeVisible(), waitForResponse>` | `<tests/cart/TC01-...spec.ts:NN>` |
| P02 | | | |
| P03 | | | |
| P04 | | | |
| P05 | | | |
| P06 | | | |
| P07 | | | |
| P08 | | | |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- `<decision and justification>`
- `<decision and justification>`

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | `<passes / fails>` |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | `<passes / fails>` |

**Implementation checklist** (mark with `x`):

- [ ] No `waitForTimeout` in my code
- [ ] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [ ] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [ ] TC01 validates **product, quantity and price** in the cart
- [ ] TC02 reaches the **order confirmation** and validates it
- [ ] After every navigation I assert that the page loaded
- [ ] Credentials read from `.env` / `process.env`, not written in code
- [ ] Tests are independent (each one can run on its own)
- [ ] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

```text
<paste the full command output here — it must show the tests passing>
```

HTML report: screenshot in `evidence/report.png` — [ ] included

### AI usage — manual adjustments

In addition to the `// AI-ADJUSTMENT:` comment in each spec, summarize here:

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | `<...>` | `<...>` | `<...>` |
| 2 | | | |

<!-- If you did not use AI, write: "No AI was used." -->

---

## Theory section (complementary)

Answer in your own words, 2 to 5 lines per question. Where it applies, use an example from the
initial script or from your implementation.

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer:

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer:

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer:

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer:

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer:

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer:

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer:

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer:

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer:

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer:

---

## Final comments (optional)

`<known limitations, improvements you would make with more time, difficulties you faced>`

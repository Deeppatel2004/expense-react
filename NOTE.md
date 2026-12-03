# Category Management Note

## Source of Truth

The backend (`expense-api/models/Expense.js`) is the source of truth for valid expense categories.

The frontend (`expense-react/src/constants.js`) maintains a matching list for displaying categories in the UI dropdown.

## Keeping Both Lists in Sync

Whenever a category is added, renamed, or removed:

1. Update the backend CATEGORIES list.
2. Update the frontend CATEGORIES list.
3. Check that both lists contain the same categories.
4. Test the expense form and backend validation.

This prevents category mismatches between the frontend and backend.

## Day 40 - Part 3: Three Unfinished Things

- Workflow: One branch with three clear commits.
- Reason: Each fix is independent and easier to review separately.

### A. pickMessage

- Empty `message`, `error`, and nested `error.message` values use the fallback.
- Added three tests for empty messages.
- Frontend tests: 6/6 passed.

### B. expense-api year validation

- Added a test for `2101-01` before changing the route.
- Added a year-range validation message for years outside 1900-2100.
- `nov` and `2026-13` still return the format validation message.
- Backend tests: 60/60 passed.
- Backend lint: passed.

### C. Delete confirmation

- Created a reusable `DeleteConfirmation` component.
- Reused it for budget and expense deletion.
- Added a loading state to expense deletion.
- Frontend tests: 6/6 passed.
- Frontend lint and build: passed.

## Day 40 - Part 4: Make the Page Small

### Before / Current Line Counts

- BudgetsPage.jsx: 147 lines (target: under 150).
- BudgetCard.jsx: 99 lines.
- BudgetForm.jsx: 238 lines.
- Total: 484 lines (target: under 624).

### Responsibility Review

- ALL: Month, budgets state, API calls, loading, errors and page handlers stay in BudgetsPage.
- ONE: Budget numbers, status, progress bar, buttons and delete confirmation stay in BudgetCard.
- NEITHER: Page layout and wrapper markup stay in the page.
- BudgetList maps budgets to BudgetCard and keeps keys on list items.
- BudgetForm handles both adding and editing through initialBudget.

### Result

- Both line-count targets were already met.
- No unnecessary code movement was made.
- No child imports api.js or accesses the token directly.
- Child components call parent callbacks instead of changing the page array directly.

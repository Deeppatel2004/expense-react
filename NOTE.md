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


## Day 42 - Part 4: Un-extract

### Component Decisions

- DeleteConfirmation: KEEP because it is used twice and contains confirmation and loading behavior.
- BudgetForm: KEEP because it owns form state and validation for adding and editing budgets.
- BudgetCard: KEEP because it represents one complete budget with its display and actions.
- BudgetList: KEEP because it owns rendering the budget collection and its React keys.
- BudgetMonthNavigation: INLINE because it contains simple Previous/Next controls and is used only once.
- BudgetPageHeader: INLINE because it contains only a heading and paragraph.
- BudgetEmptyState: INLINE because it contains only a simple paragraph.
- BudgetLoadingState: INLINE because it contains only a simple paragraph.

### BudgetForm Trade-off

- Combining add and edit avoids duplicating form fields and validation.
- The cost is more conditional behavior for initial values, create/update submission, and resetting the form.
- The component is 238 lines, but keeping one shared form is the better trade-off.
### Result

- Inlined BudgetMonthNavigation in BudgetsPage.
- Deleted the four unused component files marked INLINE.
- Kept BudgetList because it owns the collection mapping and React keys.
- Tests: 6/6 passed.
- Lint: passed.
- Production build: passed.

## Budget Month Year Limits

- Backend validation is the source of truth for the supported year range (1900–2100).
- Frontend constants (`MIN_MONTH` and `MAX_MONTH`) mirror the backend limits for URL validation and month navigation.
- Keep both ranges synchronized whenever the supported range changes.
- Backend validation remains necessary because frontend validation can be bypassed.

### Why Not Fetch the Limits from the API?

An API configuration endpoint could provide the limits to the frontend, avoiding duplicated values. However, it adds an extra request and complexity. For this project, documented matching constants are simpler.
## Expense URL Filter Validation

- Extracted URL search and category validation into `src/helpers/expenseFilters.js`.
- `readFilters(searchParams)` returns `{ q, category }`.
- Invalid categories are replaced with an empty string.
- Empty or missing search parameters return an empty search string.
- Search queries are preserved without truncation, including queries of 500 characters.
- Reason: silently truncating a search could change what the user intended to find.
- Added five tests covering valid filters, invalid categories, missing parameters, empty search, and a 500-character search.

## Part 5 - Whole Day Measurement

### Verified Helper Functions

- `isMonthString`: validates the YYYY-MM month format.
- `clampMonth`: keeps a month within the supported minimum and maximum.
- `shiftMonthSafe`: safely shifts a month within the supported range.
- `monthNavState`: checks whether Previous and Next navigation are available.
- `readFilters`: reads and validates expense search and category filters.

### Whole Day Git Measurement

- Baseline: `3b63474`
- Latest main: `04cb5da`
- PRs landed since baseline: #14, #15, and #16.
- Files changed: 7
- Insertions: 298
- Deletions: 23

### Quality Checks

- Tests: 34/34 passed.
- ESLint: passed.
- Production build: passed.

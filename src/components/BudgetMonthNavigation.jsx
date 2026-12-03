export default function BudgetMonthNavigation({
  month,
  onChange,
  formatMonth,
}) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <button
        type="button"
        onClick={() => onChange(-1)}
        aria-label="Go to previous month"
        className="rounded-lg border px-4 py-2 hover:bg-gray-50"
      >
        Previous
      </button>

      <h2 className="text-lg font-semibold">{formatMonth(month)}</h2>

      <button
        type="button"
        onClick={() => onChange(1)}
        aria-label="Go to next month"
        className="rounded-lg border px-4 py-2 hover:bg-gray-50"
      >
        Next
      </button>
    </div>
  );
}

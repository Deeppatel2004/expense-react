export default function BudgetEmptyState({ month }) {
  return (
    <p className="rounded-xl bg-slate-50 p-6 text-center text-slate-500">
      No budgets created for {month} yet.
    </p>
  );
}
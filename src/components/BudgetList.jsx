import BudgetCard from "./BudgetCard";

export default function BudgetList({
  budgets,
  deleting,
  submitting,
  onEdit,
  onConfirmDelete,
}) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {budgets.map((budget) => (
        <BudgetCard
          key={budget.id}
          budget={budget}
          deleting={deleting}
          submitting={submitting}
          onEdit={onEdit}
          onConfirmDelete={onConfirmDelete}
        />
      ))}
    </section>
  );
}
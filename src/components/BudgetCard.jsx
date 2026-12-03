import { useState } from "react";
import { formatMoney } from "../helpers";
import DeleteConfirmation from "./DeleteConfirmation";

export default function BudgetCard({
  budget,
  deleting,
  submitting,
  onEdit,
  onConfirmDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const status = {
    over: {
      card: "border-red-300 bg-red-50",
      bar: "bg-red-600",
      text: "Over budget",
    },
    warning: {
      card: "border-amber-300 bg-amber-50",
      bar: "bg-amber-500",
      text: "Near limit",
    },
    ok: {
      card: "border-emerald-200 bg-white",
      bar: "bg-emerald-600",
      text: "On track",
    },
  }[budget.status];

  const barWidth = Math.min(budget.percent, 100);

  return (
    <article className={`rounded-2xl border p-5 shadow-sm ${status.card}`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">{budget.category}</h2>
        <span className="font-bold">{status.text}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <p>
          Limit: <strong>{formatMoney(budget.limit)}</strong>
        </p>
        <p>
          Spent: <strong>{formatMoney(budget.spent)}</strong>
        </p>
        <p>
          Left: <strong>{formatMoney(budget.left)}</strong>
        </p>
        <p>
          Used: <strong>{budget.percent}%</strong>
        </p>
      </div>

      <div
        className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label={`${budget.category} budget used`}
        aria-valuenow={barWidth}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`h-full rounded-full ${status.bar}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      {confirmDelete ? (
        <DeleteConfirmation
          title="Delete budget"
          message={`Are you sure you want to delete the ${budget.category} budget?`}
          onConfirm={() => onConfirmDelete(budget.id)}
          onCancel={() => setConfirmDelete(false)}
          loading={deleting}
        />
      ) : (
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            disabled={submitting || deleting}
            aria-label={`Edit ${budget.category} budget`}
            className="flex-1 rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            Edit Budget
          </button>

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={submitting || deleting}
            aria-label={`Delete ${budget.category} budget`}
            className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Delete Budget
          </button>
        </div>
      )}
    </article>
  );
}

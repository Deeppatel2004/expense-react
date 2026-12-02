
import { formatMoney } from "../helpers";

export default function BudgetCard({
  budget,
  deletingId,
  deleting,
  submitting,
  onEdit,
  onDeleteClick,
  onConfirmDelete,
  onCancelDelete,
}) {
  const statusClass =
    budget.status === "over"
      ? "border-red-300 bg-red-50"
      : budget.status === "warning"
        ? "border-amber-300 bg-amber-50"
        : "border-emerald-200 bg-white";

  const barClass =
    budget.status === "over"
      ? "bg-red-600"
      : budget.status === "warning"
        ? "bg-amber-500"
        : "bg-emerald-600";

  const statusText =
    budget.status === "over"
      ? "Over budget"
      : budget.status === "warning"
        ? "Near limit"
        : "On track";

  return (
    <article
      className={`rounded-2xl border p-5 shadow-sm ${statusClass}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">
          {budget.category}
        </h2>

        <span className="font-bold">{statusText}</span>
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
        aria-valuenow={Math.min(budget.percent, 100)}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`h-full rounded-full ${barClass}`}
          style={{
            width: `${Math.min(budget.percent, 100)}%`,
          }}
        />
      </div>

      {/* In-page delete confirmation */}
      {deletingId === budget.id ? (
        <div className="mt-5 rounded-lg border border-red-200 bg-white p-4">
          <p className="mb-3 font-semibold text-red-700">
            Are you sure you want to delete this budget?
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onConfirmDelete(budget.id)}
              disabled={deleting}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </button>

            <button
              type="button"
              onClick={onCancelDelete}
              disabled={deleting}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            disabled={submitting || deleting}
            className="flex-1 rounded-lg bg-violet-600 px-4 py-2 font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            Edit Budget
          </button>

          <button
            type="button"
            onClick={() => onDeleteClick(budget.id)}
            disabled={submitting || deleting}
            className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Delete Budget
          </button>
        </div>
      )}
    </article>
  );
}

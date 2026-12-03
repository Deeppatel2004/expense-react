export default function DeleteConfirmation({
  title = "Confirm deletion",
  message,
  onConfirm,
  onCancel,
  loading = false,
}) {
  return (
    <div
      className="mt-5 rounded-lg border border-red-200 bg-white p-4"
      role="group"
      aria-label={title}
    >
      <h3 className="mb-3 font-semibold text-red-700">{title}</h3>

      <p className="mb-3 text-sm text-slate-700">{message}</p>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          aria-label={`Confirm: ${message}`}
          className="flex-1 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Deleting..." : "Confirm Delete"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label={`Cancel: ${message}`}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

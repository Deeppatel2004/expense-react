export function handleApiError(err, onAuthError, setError, fallback) {
  if (err.status === 401) {
    onAuthError();
    return;
  }

  setError(err.apiMessage || fallback);
}
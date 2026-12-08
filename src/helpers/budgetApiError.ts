type ApiError = {
  status: number;
  apiMessage: string;
};

export function handleApiError(
  err: ApiError,
  onAuthError: () => void,
  setError: (message: string) => void,
  fallback: string,
): void {
  if (err.status === 401) {
    onAuthError();
    return;
  }

  setError(err.apiMessage || fallback);
}

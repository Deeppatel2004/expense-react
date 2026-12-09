function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidStatus(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 100 &&
    value <= 599
  );
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function errorStatus(err: unknown): number {
  if (!isRecord(err)) return 0;

  const response = err.response;
  const apiError = err.error;

  const candidates = [
    err.status,
    isRecord(response) ? response.status : undefined,
    isRecord(apiError) ? apiError.status : undefined,
  ];

  return candidates.find(isValidStatus) ?? 0;
}

export function errorMessage(err: unknown, fallback: string): string {
  if (typeof err === "string") {
    return isNonBlankString(err) ? err : fallback;
  }

  if (!isRecord(err)) return fallback;

  const apiError = err.error;
  const candidates = [
    err.apiMessage,
    isRecord(apiError) ? apiError.message : undefined,
    err.message,
    typeof apiError === "string" ? apiError : undefined,
  ];

  return candidates.find(isNonBlankString) ?? fallback;
}

export function handleApiError(
  err: unknown,
  onAuthError: () => void,
  setError: (message: string) => void,
  fallback: string,
): void {
  if (errorStatus(err) === 401) {
    onAuthError();
    return;
  }

  setError(errorMessage(err, fallback));
}

const BASE = import.meta.env.VITE_API_URL;

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function pickMessage(data: unknown, fallback: string): string {
  if (!isRecord(data)) return fallback;

  if (isNonBlankString(data.message)) {
    return data.message;
  }

  if (isNonBlankString(data.error)) {
    return data.error;
  }

  if (isRecord(data.error) && isNonBlankString(data.error.message)) {
    return data.error.message;
  }

  return fallback;
}

class ApiRequestError extends Error {
  status: number;
  apiMessage: string;

  constructor(status: number, apiMessage: string) {
    super(String(status));
    this.name = "ApiRequestError";
    this.status = status;
    this.apiMessage = apiMessage;
  }
}

async function request(
  url: string,
  options: RequestInit = {},
): Promise<unknown> {
  const res = await fetch(`${BASE}${url}`, options);

  if (res.status === 204) {
    return null;
  }

  const data: unknown = await res.json();

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      pickMessage(data, "Something went wrong."),
    );
  }

  return data;
}

export function register(
  name: string,
  email: string,
  password: string,
): Promise<unknown> {
  return request("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
}

export function login(email: string, password: string): Promise<unknown> {
  return request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export function getMe(token: string): Promise<unknown> {
  return request("/auth/me", {
    headers: authHeaders(token),
  });
}

export function listExpenses(
  token: string,
  query: Record<string, string> = {},
): Promise<unknown> {
  const params = new URLSearchParams(query).toString();
  const url = params ? `/expenses?${params}` : "/expenses";

  return request(url, {
    headers: authHeaders(token),
  });
}

export function createExpense(
  token: string,
  body: unknown,
): Promise<unknown> {
  return request("/expenses", {
    method: "POST",
    headers: {
      ...authHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function updateExpense(
  token: string,
  id: string,
  body: unknown,
): Promise<unknown> {
  return request(`/expenses/${id}`, {
    method: "PATCH",
    headers: {
      ...authHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function deleteExpense(token: string, id: string): Promise<unknown> {
  return request(`/expenses/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
}

export function getSummary(token: string, month: string): Promise<unknown> {
  const params = new URLSearchParams({ month });

  return request(`/expenses/summary?${params}`, {
    headers: authHeaders(token),
  });
}

export function getBudgets(token: string, month: string): Promise<unknown> {
  const params = new URLSearchParams({ month });

  return request(`/budgets?${params}`, {
    headers: authHeaders(token),
  });
}

export function createBudget(token: string, body: unknown): Promise<unknown> {
  return request("/budgets", {
    method: "POST",
    headers: {
      ...authHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function updateBudget(
  token: string,
  id: string,
  body: unknown,
): Promise<unknown> {
  return request(`/budgets/${id}`, {
    method: "PATCH",
    headers: {
      ...authHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function deleteBudget(token: string, id: string): Promise<unknown> {
  return request(`/budgets/${id}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
}

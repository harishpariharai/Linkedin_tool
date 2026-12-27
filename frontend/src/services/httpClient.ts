import { API_CONFIG } from "@/config/api.config";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  params?: Record<string, string>;
  body?: unknown;
}

/** Calls a backend path from api.config.ts. ":id" style parts are filled from params. */
export function callApi(path: string, { params = {}, ...options }: RequestOptions = {}) {
  const filled = path.replace(/:(\w+)/g, (_, key: string) => encodeURIComponent(params[key] ?? ""));
  return requestJson(API_CONFIG.baseUrl + filled, options);
}

export async function requestJson(url: string, { method = "GET", body }: RequestOptions = {}): Promise<unknown> {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    if (response.ok) throw new Error("The server sent a reply that is not JSON.");
  }
  if (!response.ok) {
    const message = (data as { message?: string } | null)?.message;
    throw new Error(message ?? `Request failed (${response.status}).`);
  }
  return data;
}

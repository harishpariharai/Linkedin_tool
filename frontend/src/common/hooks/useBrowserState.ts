"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { callApi } from "@/services/httpClient";

const cache = new Map<string, unknown>();
const requested = new Set<string>();
const listeners = new Set<() => void>();
const errorKey = (key: string) => `${key}:error`;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

function store(key: string, value: unknown) {
  cache.set(key, value);
  listeners.forEach((listener) => listener());
}

function read<T>(key: string, initial: T): T {
  if (!cache.has(key)) {
    let value: unknown = initial;
    try {
      value = JSON.parse(localStorage.getItem(key) ?? "null") ?? initial;
    } catch {
      // unreadable saved value: fall back to the initial one
    }
    cache.set(key, value);
  }
  return cache.get(key) as T;
}

/**
 * State shared by every component that uses the same key.
 * It is saved in this browser, or in the backend once `apiPath` is set in api.config.ts.
 * Returns [value, setValue, error].
 */
export function useBrowserState<T>(key: string, initial: T, apiPath: string | null = null) {
  const value = useSyncExternalStore(subscribe, () => read(key, initial), () => initial);
  const error = useSyncExternalStore(subscribe, () => (cache.get(errorKey(key)) as string) ?? "", () => "");

  const run = useCallback(
    async (request: Promise<unknown>) => {
      try {
        const result = await request;
        store(errorKey(key), "");
        return result;
      } catch (cause) {
        store(errorKey(key), cause instanceof Error ? cause.message : "The server could not be reached.");
      }
    },
    [key],
  );

  useEffect(() => {
    if (!apiPath || requested.has(key)) return;
    requested.add(key);
    void run(callApi(apiPath)).then((body) => {
      if (body) store(key, body);
    });
  }, [apiPath, key, run]);

  const setValue = useCallback(
    (next: T) => {
      store(key, next);
      if (apiPath) {
        void run(callApi(apiPath, { method: "PUT", body: next }));
        return;
      }
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        store(errorKey(key), "This browser could not save the change. It will be lost when you reload.");
      }
    },
    [apiPath, key, run],
  );
  return [value, setValue, error] as const;
}

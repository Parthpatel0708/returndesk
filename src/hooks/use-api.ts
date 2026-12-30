import { useCallback, useEffect, useState } from "react";
import { apiFetch, RequestError } from "@/lib/api-client";

type Outcome<Data> = { key: string; data?: Data; error?: RequestError };

/**
 * Fetches `path` and fetches again when it changes. While a new answer is on its way,
 * `data` still holds the previous one, so the page can keep showing it.
 */
export function useApi<Data>(path: string) {
  const [attempt, setAttempt] = useState(0);
  const [outcome, setOutcome] = useState<Outcome<Data> | null>(null);
  const key = `${attempt} ${path}`;

  useEffect(() => {
    const controller = new AbortController();
    const finish = (result: Omit<Outcome<Data>, "key">) => {
      // An answer to an older question must not replace the answer to a newer one.
      if (!controller.signal.aborted) setOutcome({ key, ...result });
    };
    apiFetch<Data>(path, { signal: controller.signal }).then(
      (data) => finish({ data }),
      (error: RequestError) => finish({ error }),
    );
    return () => controller.abort();
  }, [key, path]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  /** Replaces the data with a newer version the server has already sent back. */
  const setData = useCallback((data: Data) => setOutcome((current) => current && { ...current, data }), []);

  return {
    data: outcome?.data,
    error: outcome?.error,
    // Worked out from the key instead of stored, so it is never out of step with the path.
    isLoading: outcome?.key !== key,
    reload,
    setData,
  };
}

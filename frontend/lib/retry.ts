// When TanStack Query should try a failed request again.
// A 4xx answer (a bad area, too large, out of range, unknown region) won't change on a
// second try, and retrying it doubles slow backend work, e.g. a big area's calendar
// refused with 422. Network failures and 5xx get one more try.

import { ApiError } from "./api.ts";

export function shouldRetry(failures: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
  return failures < 1;
}

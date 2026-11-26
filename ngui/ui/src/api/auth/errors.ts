import type { AuthErrorParam } from "./types";

/**
 * Carries the optscale error envelope `{"error": {"error_code": "OA00xx", "reason": "…", "params": […]}}`
 * so callers can branch on the code instead of on a message. `params` fill the `%s` in `reason`.
 */
export class AuthApiError extends Error {
  readonly status: number;

  readonly errorCode: string;

  readonly params: AuthErrorParam[];

  constructor({
    status,
    errorCode,
    reason,
    params = [],
  }: {
    status: number;
    errorCode: string;
    reason: string;
    params?: AuthErrorParam[];
  }) {
    super(reason);
    this.name = "AuthApiError";
    this.status = status;
    this.errorCode = errorCode;
    this.params = params;
  }
}

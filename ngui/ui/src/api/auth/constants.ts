export const MFA_METHOD_TYPE = Object.freeze({
  TOTP: "totp",
  EMAIL: "email",
} as const);

export const AUTH_ERROR_CODE = Object.freeze({
  NOT_FOUND: "OA0003",
  INVALID_CREDENTIALS: "OA0037",
  INTERNAL_ERROR: "OA0061",
  // Not an OA code: what the service writes for a bare `HTTPError(503)`, an e-mail it cannot send.
  SERVICE_UNAVAILABLE: "U0503",
  INVALID_VERIFICATION_CODE: "OA0071",
  CODE_REQUESTED_TOO_SOON: "OA0072",
  EMAIL_NOT_VERIFIED: "OA0073",
  // Only for e-mail: a user can have any number of authenticator apps.
  MFA_METHOD_EXISTS: "OA0082",
  INVALID_AUTHENTICATION_CODE: "OA0083",
  MFA_METHOD_ALREADY_CONFIRMED: "OA0084",
  LOGIN_CHALLENGE_NOT_FOUND: "OA0085",
  INVALID_MFA_CODE: "OA0086",
  MFA_ATTEMPTS_EXCEEDED: "OA0087",
  // Another sign-in of the user's already enrolled a method, so this challenge can no longer.
  MFA_ALREADY_ENROLLED: "OA0089",
  // 10 wrong codes per user in 15 minutes, across challenges — also refused when a sign-in would start a new one.
  TOO_MANY_FAILED_ATTEMPTS: "OA0090",
  // Removing the last confirmed method while an organization enforces MFA.
  LAST_MFA_METHOD_ENFORCED: "OA0091",
} as const);

import { ObjectValues } from "utils/types";
import { MFA_METHOD_TYPE } from "./constants";

export type MfaMethodType = ObjectValues<typeof MFA_METHOD_TYPE>;

/** Snake_case: the auth service payload verbatim, in a login challenge and under `/mfa_methods` alike. */
export type MfaMethod = {
  id: string;
  type: MfaMethodType;
  // `null` for an authenticator app enrolled without one; an e-mail method always carries the masked address.
  label: string | null;
  is_default: boolean;
  confirmed: boolean;
};

/** A value filling a `%s` in an error's `reason` — the auth service passes strings and numbers. */
export type AuthErrorParam = string | number;

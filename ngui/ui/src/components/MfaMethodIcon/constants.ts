import { MFA_METHOD_TYPE } from "api/auth/constants";
import { MfaMethodType } from "api/auth/types";

export const MFA_METHOD_NAME_MESSAGE_ID: Record<MfaMethodType, string> = {
  [MFA_METHOD_TYPE.TOTP]: "signIn:authenticatorApp",
  [MFA_METHOD_TYPE.EMAIL]: "signIn:emailVerificationCode",
};

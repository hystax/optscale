import { LoginChallenge } from "api/auth/signIn";
import { MfaMethod } from "api/auth/types";
import { EMAIL_CODE_FAILURE, MFA_CHALLENGE_VIEW } from "./constants";
import { EmailCodeFailure, MfaChallengeStage } from "./types";

export const EMAIL_CODE_FAILURE_MESSAGE_ID: Record<EmailCodeFailure, string> = {
  [EMAIL_CODE_FAILURE.TOO_SOON]: "mfaSetup:codeRequestedTooSoon",
  [EMAIL_CODE_FAILURE.UNEXPECTED]: "somethingWentWrong",
};

type ChallengeMethods = Pick<LoginChallenge, "methods" | "default_method_id">;

export const getSelectableMethods = ({ methods }: Pick<LoginChallenge, "methods">): MfaMethod[] =>
  methods.filter(({ confirmed }) => confirmed);

/** The default method when it is selectable, else the only method there is — `null` asks the visitor to pick. */
export const getPreselectedMethod = (challenge: ChallengeMethods): MfaMethod | null => {
  const selectableMethods = getSelectableMethods(challenge);

  const defaultMethod = selectableMethods.find(({ id }) => id === challenge.default_method_id);

  if (defaultMethod) {
    return defaultMethod;
  }

  return selectableMethods.length === 1 ? selectableMethods[0] : null;
};

export const getMfaChallengeStage = (
  challenge: Pick<LoginChallenge, "methods">,
  { selectedMethodId, isPickingMethod }: { selectedMethodId: string | null; isPickingMethod: boolean }
): MfaChallengeStage => {
  const selectableMethods = getSelectableMethods(challenge);

  if (selectableMethods.length === 0) {
    return { view: MFA_CHALLENGE_VIEW.NO_SELECTABLE_METHODS };
  }

  const selectedMethod = selectableMethods.find(({ id }) => id === selectedMethodId);

  if (isPickingMethod || !selectedMethod) {
    return { view: MFA_CHALLENGE_VIEW.METHOD_PICKER };
  }

  return { view: MFA_CHALLENGE_VIEW.CODE_ENTRY, method: selectedMethod };
};

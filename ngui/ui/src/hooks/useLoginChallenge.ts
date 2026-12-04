import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthToken, LOGIN_CHALLENGE_STATE, LoginChallenge } from "api/auth/signIn";
import { getLoginUrl, LOGIN, MFA_CHALLENGE, MFA_ENROLLMENT } from "urls";
import { ChallengeContinuation, MfaTerminalFailure, SignInRouterState } from "utils/signIn/types";

const getLoginChallengeUrl = ({ state }: Pick<LoginChallenge, "state">) =>
  state === LOGIN_CHALLENGE_STATE.ENROLLMENT_REQUIRED ? MFA_ENROLLMENT : MFA_CHALLENGE;

const useSignInRouterState = (): SignInRouterState => (useLocation().state as SignInRouterState | null) ?? {};

export const useLoginChallenge = (): LoginChallenge | null => useSignInRouterState().challenge ?? null;

export const useMfaTerminalFailure = (): MfaTerminalFailure | null => useSignInRouterState().mfaTerminalFailure ?? null;

export const useChallengeContinuation = (): ChallengeContinuation | null => useSignInRouterState().continuation ?? null;

export const useRecoveryToken = (): AuthToken | null => useSignInRouterState().recoveryToken ?? null;

/** The login page for starting this sign-in over: the address filled in, the starting page's query (`next`) kept. */
export const useChallengeLoginUrl = () => {
  const { challenge, mfaTerminalFailure, continuation } = useSignInRouterState();

  const userEmail = challenge?.user_email ?? mfaTerminalFailure?.userEmail;

  return userEmail ? getLoginUrl(userEmail, continuation?.search) : LOGIN;
};

/** Opens the MFA or enrollment step for a `202` challenge. */
export const useStartLoginChallenge = () => {
  const navigate = useNavigate();

  return useCallback(
    (
      challenge: LoginChallenge,
      { replace = false, continuation }: { replace?: boolean; continuation?: ChallengeContinuation } = {}
    ) => {
      const state: SignInRouterState = { challenge, continuation };

      navigate(getLoginChallengeUrl(challenge), { replace, state });
    },
    [navigate]
  );
};

/**
 * Swaps the challenge for the failure in the current history entry, so Back never revives a dead challenge. The
 * continuation stays, so a fresh sign-in keeps the query the first one started with.
 */
export const useEndLoginChallenge = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const continuation = useChallengeContinuation() ?? undefined;

  return useCallback(
    (mfaTerminalFailure: MfaTerminalFailure) => {
      const state: SignInRouterState = { mfaTerminalFailure, continuation };

      navigate(pathname, { replace: true, state });
    },
    [navigate, pathname, continuation]
  );
};

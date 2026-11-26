import { AuthToken, LoginChallenge, MfaTerminalFailureReason } from "api/auth/signIn";

export type MfaTerminalFailure = {
  reason: MfaTerminalFailureReason;
  userEmail: string;
};

/**
 * Where a passed challenge leads; without one the app opens. `search` keeps the starting page's query (capability,
 * `showPolicy`), which the challenge URL drops.
 */
export type ChallengeContinuation = {
  /** Recovery still has to set the new password with the token, so it goes back there instead of signing in. */
  returnsToPasswordRecovery?: boolean;
  search: string;
};

/** What the sign-in steps hand each other in router state — no token exists yet to fetch it with. */
export type SignInRouterState = {
  challenge?: LoginChallenge;
  continuation?: ChallengeContinuation;
  mfaTerminalFailure?: MfaTerminalFailure;
  /** Back on the recovery page after its challenge; the new password is set with this token. */
  recoveryToken?: AuthToken;
};

/** What the login form shows when a sign-in is refused. */
export type LoginFormError = {
  messageId: string;
};

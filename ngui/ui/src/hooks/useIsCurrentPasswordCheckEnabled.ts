import { getEnvironmentVariable } from "utils/env";

/** `VITE_CURRENT_PASSWORD_CHECK=true` asks for the current password on a password change and sends it — the auth service rejects the field so far. */
export const useIsCurrentPasswordCheckEnabled = () => getEnvironmentVariable("VITE_CURRENT_PASSWORD_CHECK") === "true";

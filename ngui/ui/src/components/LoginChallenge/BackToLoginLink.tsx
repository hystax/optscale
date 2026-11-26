import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import { FormattedMessage } from "react-intl";
import { Link as RouterLink } from "react-router-dom";
import { useChallengeLoginUrl } from "hooks/useLoginChallenge";

type BackToLoginLinkProps = {
  /** Where to, when not back to this sign-in's own login page. */
  to?: string;
  messageId?: string;
  dataTestId?: string;
};

/** Leaves the sign-in steps for the login page — "Back", or "Sign out" where no session exists yet. */
const BackToLoginLink = ({ to, messageId = "back", dataTestId = "btn_back_to_login" }: BackToLoginLinkProps) => {
  const challengeLoginUrl = useChallengeLoginUrl();

  return (
    <Box display="flex" justifyContent="center">
      <Link component={RouterLink} to={to ?? challengeLoginUrl} color="primary" data-test-id={dataTestId}>
        <FormattedMessage id={messageId} />
      </Link>
    </Box>
  );
};

export default BackToLoginLink;

import { ComponentProps } from "react";
import { Route } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { click, find } from "tests/dom";
import LandingPage from "tests/LandingPage";
import { renderWithProviders } from "tests/renderWithProviders";
import { MFA_REQUIRED_CHALLENGE } from "tests/signInFixtures";
import { MFA_CHALLENGE, LOGIN } from "urls";
import { SignInRouterState } from "utils/signIn/types";
import BackToLoginLink from "./BackToLoginLink";

let unmount: () => void;

const renderLink = (props: ComponentProps<typeof BackToLoginLink> = {}, state?: SignInRouterState) => {
  ({ unmount } = renderWithProviders({
    initialEntry: { pathname: MFA_CHALLENGE, state },
    routes: (
      <>
        <Route path={MFA_CHALLENGE} element={<BackToLoginLink {...props} />} />
        <Route path={LOGIN} element={<LandingPage testId="login_page" />} />
      </>
    ),
  }));
};

describe("BackToLoginLink", () => {
  afterEach(() => unmount());

  it("reads Back and leads to the login page", async () => {
    renderLink();

    expect(find("btn_back_to_login")?.textContent).toBe("Back");

    await click("btn_back_to_login");

    expect(find("login_page")).not.toBeNull();
  });

  it("goes back with the challenge's address filled in and the query the sign-in started with", async () => {
    renderLink({}, { challenge: MFA_REQUIRED_CHALLENGE, continuation: { search: "?next=%2Fprofile" } });

    await click("btn_back_to_login");

    expect(find("login_page")?.getAttribute("data-search")).toBe(
      `?next=%2Fprofile&email=${encodeURIComponent(MFA_REQUIRED_CHALLENGE.user_email)}`
    );
  });

  it("goes where a screen sends it instead, whatever the challenge", async () => {
    renderLink({ to: LOGIN }, { challenge: MFA_REQUIRED_CHALLENGE, continuation: { search: "?next=%2Fprofile" } });

    await click("btn_back_to_login");

    expect(find("login_page")?.getAttribute("data-search")).toBe("");
  });

  it("leads to the login page under the label and test id a screen gives it", async () => {
    renderLink({ messageId: "signOut", dataTestId: "btn_sign_out" });

    expect(find("btn_back_to_login")).toBeNull();
    expect(find("btn_sign_out")?.textContent).toBe("Sign out");

    await click("btn_sign_out");

    expect(find("login_page")).not.toBeNull();
  });
});

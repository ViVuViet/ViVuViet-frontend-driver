import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useSessionStore } from "@/global-states/session-store";
import { mockRouter, resetMockNavigation, setMockNavigationState } from "@/test/mocks/next-navigation";
import { RequireSession } from "../require-session";

describe("RequireSession", () => {
  beforeEach(() => {
    resetMockNavigation();
    useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  });

  it("redirects unauthenticated user to /dang-nhap with next param once ready", () => {
    setMockNavigationState({ pathname: "/xe" });
    useSessionStore.setState({ user: null, ready: true, readyWithUser: false });

    const { container } = render(
      <RequireSession>
        <div>Secret</div>
      </RequireSession>
    );

    expect(container).toBeEmptyDOMElement();
    expect(mockRouter.replace).toHaveBeenCalledWith("/dang-nhap?next=%2Fxe");
  });

  it("redirects user without required permission to /khong-co-quyen", () => {
    setMockNavigationState({ pathname: "/xe" });
    useSessionStore.setState({
      ready: true,
      readyWithUser: true,
      user: {
        id: "u2",
        identifier: "cust@vivu.vn",
        name: "Cust",
        roles: ["customer"],
        permissions: ["profile:read"],
      },
    });

    render(
      <RequireSession>
        <div>Vehicle</div>
      </RequireSession>
    );

    expect(mockRouter.replace).toHaveBeenCalledWith("/khong-co-quyen");
  });

  it("renders protected children for authorized driver", () => {
    setMockNavigationState({ pathname: "/xe" });
    useSessionStore.setState({
      ready: true,
      readyWithUser: true,
      user: {
        id: "u1",
        identifier: "tx@vivu.vn",
        name: "Driver",
        roles: ["driver"],
        permissions: ["vehicle:read"],
      },
    });

    render(
      <RequireSession>
        <div>Vehicle Cockpit</div>
      </RequireSession>
    );

    expect(screen.getByText("Vehicle Cockpit")).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { logoutRequest } from "@/lib/auth/session";
import { mockRouter, resetMockNavigation } from "@/test/mocks/next-navigation";
import { LogoutButton } from "../logout-button";

vi.mock("@/lib/auth/session", () => ({
  logoutRequest: vi.fn().mockResolvedValue(undefined),
}));

describe("LogoutButton", () => {
  beforeEach(() => {
    resetMockNavigation();
    vi.clearAllMocks();
  });

  it("logs out and navigates to login page", async () => {
    const user = userEvent.setup();
    render(<LogoutButton />);

    await user.click(screen.getByRole("button", { name: "Đăng xuất khỏi thiết bị này" }));

    expect(logoutRequest).toHaveBeenCalledTimes(1);
    expect(mockRouter.replace).toHaveBeenCalledWith("/dang-nhap");
    expect(mockRouter.refresh).toHaveBeenCalledTimes(1);
  });
});

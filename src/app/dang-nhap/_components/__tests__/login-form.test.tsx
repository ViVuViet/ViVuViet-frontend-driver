import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loginRequest } from "@/lib/auth/session";
import { LoginForm } from "../login-form";

vi.mock("@/lib/auth/session", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth/session")>("@/lib/auth/session");
  return { ...actual, loginRequest: vi.fn() };
});

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders driver login inputs and toggles password visibility", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const pwdInput = screen.getByLabelText("Mật khẩu");
    expect(pwdInput).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Hiện mật khẩu" }));
    expect(pwdInput).toHaveAttribute("type", "text");
  });

  it("shows inline error when submitted empty and submits when filled", async () => {
    vi.mocked(loginRequest).mockResolvedValue({
      id: "u1",
      identifier: "0912345678",
      name: "Tai Xe",
      roles: ["driver"],
      permissions: [],
    });

    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));
    expect(screen.getByRole("status")).toHaveTextContent("Vui lòng nhập đầy đủ");

    await user.type(screen.getByLabelText("Số điện thoại hoặc email"), "0912345678");
    await user.type(screen.getByLabelText("Mật khẩu"), "Pass123!");
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }));

    expect(loginRequest).toHaveBeenCalledTimes(1);
  });
});

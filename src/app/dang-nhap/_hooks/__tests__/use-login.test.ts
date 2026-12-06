import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthApiError, loginRequest } from "@/lib/auth/session";
import { mockRouter, resetMockNavigation } from "@/test/mocks/next-navigation";
import { useLogin } from "../use-login";

vi.mock("@/lib/auth/session", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth/session")>("@/lib/auth/session");
  return {
    ...actual,
    loginRequest: vi.fn(),
  };
});

describe("useLogin hook", () => {
  beforeEach(() => {
    resetMockNavigation();
    vi.clearAllMocks();
    window.history.replaceState({}, "", "/dang-nhap?next=%2Fchuyen");
  });

  it("validates missing identifier or password before calling loginRequest", async () => {
    const { result } = renderHook(() => useLogin());

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent<HTMLFormElement>);
    });

    expect(result.current.fieldErrors).toEqual({ identifier: true, password: true });
    expect(result.current.status?.kind).toBe("error");
    expect(loginRequest).not.toHaveBeenCalled();
  });

  it("submits trimmed credentials and redirects to safe next target", async () => {
    vi.mocked(loginRequest).mockResolvedValue({
      id: "u1",
      identifier: "tx@vivu.vn",
      name: "Tai Xe",
      roles: ["driver"],
      permissions: [],
    });

    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setIdentifier("  0912345678  ");
      result.current.setPassword("Pass123!");
      result.current.setRemember(true);
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent<HTMLFormElement>);
    });

    expect(loginRequest).toHaveBeenCalledWith({
      identifier: "0912345678",
      password: "Pass123!",
      remember: true,
    });
    expect(mockRouter.replace).toHaveBeenCalledWith("/chuyen");
  });

  it("displays AuthApiError message when login fails", async () => {
    vi.mocked(loginRequest).mockRejectedValue(new AuthApiError("Sai mật khẩu", 401));

    const { result } = renderHook(() => useLogin());
    act(() => {
      result.current.setIdentifier("tx@vivu.vn");
      result.current.setPassword("wrong");
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: vi.fn() } as unknown as React.FormEvent<HTMLFormElement>);
    });

    expect(result.current.status).toEqual({ kind: "error", message: "Sai mật khẩu" });
  });
});

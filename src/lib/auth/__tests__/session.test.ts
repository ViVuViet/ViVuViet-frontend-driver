import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/global-states/session-store";
import { AuthApiError, getCurrentUser, loginRequest, logoutRequest } from "../session";
import { ApiError } from "@/api/types";
import { getItem, STORAGE_KEYS } from "@/utils/storage";

vi.mock("@/api/auth/api/login", () => ({
  loginAPI: vi.fn(),
}));
vi.mock("@/api/auth/api/get-me", () => ({
  getMeAPI: vi.fn(),
}));
vi.mock("@/api/auth/api/logout", () => ({
  logoutAPI: vi.fn(),
}));

import { loginAPI } from "@/api/auth/api/login";
import { getMeAPI } from "@/api/auth/api/get-me";
import { logoutAPI } from "@/api/auth/api/logout";

function makeJwt(sub: string): string {
  const b64 = btoa(JSON.stringify({ sub, exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `hdr.${b64}.sig`;
}

describe("auth session requests", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
    vi.clearAllMocks();
  });

  it("loginRequest persists tokens, populates store, and returns user", async () => {
    vi.mocked(loginAPI).mockResolvedValue({
      accessToken: makeJwt("drv-1"),
      refreshToken: "ref-1",
    });
    vi.mocked(getMeAPI).mockResolvedValue({
      id: "drv-1",
      fullName: "Tài Xế 1",
      email: "drv1@vivuviet.vn",
      authorities: ["DRIVER:comp-1"],
    });

    const user = await loginRequest({ identifier: "drv1@vivuviet.vn", password: "123" });

    expect(user.id).toBe("drv-1");
    expect(getItem(STORAGE_KEYS.refreshToken)).toBe("ref-1");
    expect(useSessionStore.getState().readyWithUser).toBe(true);
  });

  it("loginRequest wraps ApiError in AuthApiError", async () => {
    vi.mocked(loginAPI).mockRejectedValue(new ApiError(1002, "Sai mật khẩu", 401));

    await expect(loginRequest({ identifier: "a", password: "b" })).rejects.toMatchObject({
      name: "AuthApiError",
      status: 401,
      message: "Sai mật khẩu",
    } satisfies Partial<AuthApiError>);
  });

  it("logoutRequest clears tokens and session store even if API rejects", async () => {
    window.localStorage.setItem(STORAGE_KEYS.accessToken, "tok");
    vi.mocked(logoutAPI).mockRejectedValue(new Error("network"));

    await logoutRequest();

    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("getCurrentUser clears session when /me fails", async () => {
    window.localStorage.setItem(STORAGE_KEYS.accessToken, makeJwt("drv-1"));
    vi.mocked(getMeAPI).mockRejectedValue(new Error("401"));

    expect(await getCurrentUser()).toBeNull();
    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
  });
});

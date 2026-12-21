import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { getQueryClient } from "@/api/query-client";
import { useSessionStore } from "@/global-states/session-store";
import { STORAGE_KEYS, getItem, setItem } from "@/utils/storage";
import { AuthApiError, loginRequest, logoutRequest } from "../session";
import { makeMe } from "@/test/fixtures/me";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

function envelope<T>(wsResponse: T, code = 0, message = "OK") {
  return { code, message, wsResponse };
}

const tokens = {
  tokenType: "Bearer",
  accessToken: "access-1",
  refreshToken: "refresh-1",
  expiresIn: 3600,
};

describe("loginRequest — đăng nhập tài xế", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, hydrated: false });
    getQueryClient().clear();
  });

  it("DRIVER hợp lệ → lưu token, nạp hồ sơ thật và cache /me", async () => {
    server.use(
      http.post(`${base}/auth/login`, () => HttpResponse.json(envelope(tokens))),
      http.get(`${base}/me`, () => HttpResponse.json(envelope(makeMe()))),
    );

    const user = await loginRequest({ identifier: "tai@x.com", password: "x" });

    expect(user).toEqual({
      id: "user-1",
      name: "Nguyễn Văn Tài",
      email: "tai@x.com",
      phone: "0912345678",
    });
    expect(getItem(STORAGE_KEYS.accessToken)).toBe("access-1");
    expect(getQueryClient().getQueryData(["me"])).toMatchObject({
      id: "user-1",
    });
  });

  it("không phải DRIVER → AuthApiError 403, xoá phiên và cache", async () => {
    server.use(
      http.post(`${base}/auth/login`, () => HttpResponse.json(envelope(tokens))),
      http.get(`${base}/me`, () =>
        HttpResponse.json(
          envelope(makeMe({ authorities: ["CUSTOMER:company-1"] })),
        ),
      ),
    );

    await expect(
      loginRequest({ identifier: "a@x.com", password: "x" }),
    ).rejects.toMatchObject({
      name: "AuthApiError",
      status: 403,
    });

    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
    expect(getQueryClient().getQueryData(["me"])).toBeUndefined();
  });

  it("tài khoản chưa ACTIVE → AuthApiError 403 với lý do kích hoạt", async () => {
    server.use(
      http.post(`${base}/auth/login`, () => HttpResponse.json(envelope(tokens))),
      http.get(`${base}/me`, () =>
        HttpResponse.json(envelope(makeMe({ accountStatus: "PENDING" }))),
      ),
    );

    await expect(
      loginRequest({ identifier: "a@x.com", password: "x" }),
    ).rejects.toMatchObject({
      name: "AuthApiError",
      status: 403,
      message: expect.stringContaining("kích hoạt"),
    });
  });

  it("token rỗng → AuthApiError 502, không lưu phiên", async () => {
    server.use(
      http.post(`${base}/auth/login`, () =>
        HttpResponse.json(envelope({ ...tokens, accessToken: "" })),
      ),
    );

    await expect(
      loginRequest({ identifier: "a@x.com", password: "x" }),
    ).rejects.toMatchObject({ name: "AuthApiError", status: 502 });

    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("/me lỗi mạng → giữ phiên tạm với tên từ identifier", async () => {
    server.use(
      http.post(`${base}/auth/login`, () => HttpResponse.json(envelope(tokens))),
      http.get(`${base}/me`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );

    const user = await loginRequest({
      identifier: "a.b_c-d@x.com",
      password: "x",
    });

    expect(user.name).toBe("A B C D");
    expect(getItem(STORAGE_KEYS.accessToken)).toBe("access-1");
  });

  it("/me trả INVALID_TOKEN → interceptor xoá phiên, đăng nhập báo 502", async () => {
    server.use(
      http.post(`${base}/auth/login`, () => HttpResponse.json(envelope(tokens))),
      http.get(`${base}/me`, () =>
        HttpResponse.json(envelope(null, 6, "Token hỏng"), { status: 401 }),
      ),
      http.post(`${base}/auth/refresh`, () =>
        HttpResponse.json(envelope(null, 6, "Refresh hỏng"), { status: 401 }),
      ),
    );

    await expect(
      loginRequest({ identifier: "a@x.com", password: "x" }),
    ).rejects.toMatchObject({ name: "AuthApiError", status: 502 });

    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });
});

describe("logoutRequest", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, hydrated: false });
    getQueryClient().clear();
  });

  function captureLogout(
    respond: () => HttpResponse = () => HttpResponse.json(envelope(null)),
  ) {
    const captured = { calls: 0, body: null as unknown };
    server.use(
      http.post(`${base}/auth/logout`, async ({ request }) => {
        captured.calls += 1;
        const text = await request.text();
        captured.body = text.length > 0 ? JSON.parse(text) : null;

        return respond();
      }),
    );

    return captured;
  }

  it("gửi refreshToken từ session store và xoá sạch phiên + cache /me", async () => {
    useSessionStore.setState({ user: { name: "Tài xế" } });
    setItem(STORAGE_KEYS.refreshToken, "refresh-1");
    setItem(STORAGE_KEYS.accessToken, "access-1");
    getQueryClient().setQueryData(["me"], makeMe());
    const captured = captureLogout();

    await logoutRequest();

    expect(captured.calls).toBe(1);
    expect(captured.body).toEqual({
      wsRequest: { refreshToken: "refresh-1" },
    });
    expect(getItem(STORAGE_KEYS.refreshToken)).toBeNull();
    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
    expect(getQueryClient().getQueryData(["me"])).toBeUndefined();
  });

  it("dù logoutAPI lỗi vẫn xoá phiên và cache /me", async () => {
    useSessionStore.setState({ user: { name: "Tài xế" } });
    setItem(STORAGE_KEYS.refreshToken, "refresh-1");
    getQueryClient().setQueryData(["me"], makeMe());
    const captured = captureLogout(() =>
      HttpResponse.json({ message: "boom" }, { status: 500 }),
    );

    await expect(logoutRequest()).resolves.toBeUndefined();
    expect(captured.calls).toBe(1);
    expect(useSessionStore.getState().user).toBeNull();
    expect(getItem(STORAGE_KEYS.refreshToken)).toBeNull();
    expect(getQueryClient().getQueryData(["me"])).toBeUndefined();
  });

  it("không còn token nào → bỏ qua gọi API nhưng vẫn clear phiên + cache", async () => {
    useSessionStore.setState({ user: { name: "Tài xế" } });
    getQueryClient().setQueryData(["me"], makeMe());
    const captured = captureLogout();

    await logoutRequest();

    expect(captured.calls).toBe(0);
    expect(useSessionStore.getState().user).toBeNull();
    expect(getQueryClient().getQueryData(["me"])).toBeUndefined();
  });

  it("mất refresh token nhưng còn access token → vẫn gọi API (không body) để blacklist", async () => {
    useSessionStore.setState({ user: { name: "Tài xế" } });
    setItem(STORAGE_KEYS.accessToken, "access-1");
    const captured = captureLogout();

    await logoutRequest();

    expect(captured.calls).toBe(1);
    expect(captured.body).toBeNull();
    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it("logout thành công cũng xoá phiên", async () => {
    useSessionStore.setState({ user: { name: "Tài xế" } });
    setItem(STORAGE_KEYS.refreshToken, "refresh-1");
    const captured = captureLogout();

    await logoutRequest();
    expect(captured.calls).toBe(1);
    expect(useSessionStore.getState().user).toBeNull();
  });
});

describe("AuthApiError", () => {
  it("giữ status và code", () => {
    const error = new AuthApiError("Lỗi", 403, 6);
    expect(error.name).toBe("AuthApiError");
    expect(error.status).toBe(403);
    expect(error.code).toBe(6);
  });
});
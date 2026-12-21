import { afterEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";

import { logoutAPI } from "../logout";
import { API_BASE_URL } from "@/api/client/base";
import { server } from "@/test/msw/server";

const base = API_BASE_URL;

type CapturedRequest = {
  calls: number;
  body: unknown;
};

function captureLogout(): CapturedRequest {
  const captured: CapturedRequest = { calls: 0, body: null };

  server.use(
    http.post(`${base}/auth/logout`, async ({ request }) => {
      captured.calls += 1;
      const text = await request.text();
      captured.body = text.length > 0 ? JSON.parse(text) : null;

      return HttpResponse.json({ code: 0, message: "OK", wsResponse: null });
    })
  );

  return captured;
}

afterEach(() => {
  server.resetHandlers();
});

describe("logoutAPI — BUG-DRV-20 (FE-P05)", () => {
  it("có refreshToken → gửi body wsRequest.refreshToken để BE thu hồi phiên", async () => {
    const captured = captureLogout();

    await logoutAPI("refresh-1");

    expect(captured.calls).toBe(1);
    expect(captured.body).toEqual({
      wsRequest: { refreshToken: "refresh-1" },
    });
  });

  it("không có refreshToken → POST không body (BE chỉ blacklist access token)", async () => {
    const captured = captureLogout();

    await logoutAPI();

    expect(captured.calls).toBe(1);
    expect(captured.body).toBeNull();
  });

  it("refreshToken null/rỗng → không gửi body", async () => {
    const captured = captureLogout();

    await logoutAPI(null);
    expect(captured.body).toBeNull();

    await logoutAPI("");
    expect(captured.body).toBeNull();
    expect(captured.calls).toBe(2);
  });

  it("API lỗi (500, envelope code≠0) → reject ApiError để caller quyết định clear", async () => {
    server.use(
      http.post(`${base}/auth/logout`, () =>
        HttpResponse.json({ code: 1, message: "boom" }, { status: 500 })
      )
    );

    await expect(logoutAPI("refresh-1")).rejects.toMatchObject({
      name: "ApiError",
      code: 1,
      status: 500,
    });
  });
});

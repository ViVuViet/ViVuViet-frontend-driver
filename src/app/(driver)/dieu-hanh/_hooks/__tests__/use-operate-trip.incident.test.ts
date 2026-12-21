import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { envelope, makeBackendTrip } from "@/test/fixtures/backend-trip";
import { server } from "@/test/msw/server";

import { useOperateTrip } from "../use-operate-trip";

const base = API_BASE_URL;
const TRIP_ID = "trip-op-1";

const incidentResponse = {
  id: "incident-1",
  tripId: TRIP_ID,
  type: "PASSENGER_NO_SHOW",
  description: "Khách không có mặt",
  status: "OPEN",
  openedAt: "2026-01-15T08:00:00+07:00",
};

function stubTrip() {
  server.use(
    http.get(`${base}/me/driver-trips/:id`, () =>
      HttpResponse.json(
        envelope(
          makeBackendTrip({
            tripId: TRIP_ID,
            tripStatus: "IN_PROGRESS",
            assignmentStatus: "ARRIVED",
          })
        )
      )
    )
  );
}

describe("useOperateTrip — submitIncident không nuốt lỗi (BUG-DRV-21, FE-P06)", () => {
  it("reportIncidentAPI lỗi nghiệp vụ (code ≠ 0): submitIncident reject kèm message, isMutating tắt lại", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () =>
        HttpResponse.json({ code: 7, message: "Không gửi được báo cáo" })
      )
    );

    const { result } = renderHook(() => useOperateTrip({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    let caught: unknown;
    await act(async () => {
      try {
        await result.current.submitIncident("PASSENGER_NO_SHOW", "Khách không có mặt");
      } catch (err: unknown) {
        caught = err;
      }
    });

    expect(caught).toBeInstanceOf(Error);
    expect((caught as Error).message).toBe("Không gửi được báo cáo");
    expect(result.current.isMutating("incident")).toBe(false);
  });

  it("lỗi mạng (không có envelope): reject kèm thông báo kết nối thay vì nuốt lỗi", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () =>
        HttpResponse.error()
      )
    );

    const { result } = renderHook(() => useOperateTrip({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    await act(async () => {
      await expect(
        result.current.submitIncident("TRAFFIC", "Tắc đường cao tốc")
      ).rejects.toThrow("Không kết nối được máy chủ. Vui lòng thử lại.");
    });
    expect(result.current.isMutating("incident")).toBe(false);
  });

  it("gửi thành công (code = 0): submitIncident resolve true, isMutating tắt lại", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () =>
        HttpResponse.json(envelope(incidentResponse))
      )
    );

    const { result } = renderHook(() => useOperateTrip({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    let outcome: boolean | undefined;
    await act(async () => {
      outcome = await result.current.submitIncident(
        "PASSENGER_NO_SHOW",
        "Khách không có mặt"
      );
    });

    expect(outcome).toBe(true);
    expect(result.current.isMutating("incident")).toBe(false);
  });

  it("gửi body đúng loại + mô tả tới /incidents", async () => {
    stubTrip();
    let capturedBody: unknown = null;
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json(envelope(incidentResponse));
      })
    );

    const { result } = renderHook(() => useOperateTrip({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    await act(async () => {
      await result.current.submitIncident("VEHICLE_BREAKDOWN", "Xe nổ lốp");
    });

    expect(capturedBody).toEqual({
      wsRequest: { type: "VEHICLE_BREAKDOWN", description: "Xe nổ lốp" },
    });
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

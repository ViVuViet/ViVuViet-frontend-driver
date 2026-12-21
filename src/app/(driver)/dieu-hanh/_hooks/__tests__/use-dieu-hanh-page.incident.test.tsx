import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";

import { API_BASE_URL } from "@/api/client/base";
import { envelope, makeBackendTrip } from "@/test/fixtures/backend-trip";
import { server } from "@/test/msw/server";

import { useDieuHanhPage } from "../use-dieu-hanh-page";

const base = API_BASE_URL;
const TRIP_ID = "trip-1";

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

describe("useDieuHanhPage — lỗi báo sự cố hiển thị trên modal (BUG-DRV-21, FE-P06)", () => {
  it("API lỗi nghiệp vụ (code ≠ 0): giữ modal mở, lưu incidentError = message BE", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () =>
        HttpResponse.json({ code: 7, message: "Không gửi được báo cáo" })
      )
    );

    const { result } = renderHook(() => useDieuHanhPage({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    act(() => result.current.openIncidentModal());
    expect(result.current.incidentOpen).toBe(true);
    expect(result.current.incidentError).toBeNull();

    await act(async () => {
      await result.current.submitIncident("PASSENGER_NO_SHOW", "Khách không có mặt");
    });

    expect(result.current.incidentOpen).toBe(true);
    expect(result.current.incidentError).toBe("Không gửi được báo cáo");
    expect(result.current.isMutating("incident")).toBe(false);
  });

  it("lỗi mạng (không có envelope): lưu message kết nối, không đóng modal", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () => HttpResponse.error())
    );

    const { result } = renderHook(() => useDieuHanhPage({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    act(() => result.current.openIncidentModal());

    await act(async () => {
      await result.current.submitIncident("TRAFFIC", "Tắc đường cao tốc");
    });

    expect(result.current.incidentOpen).toBe(true);
    expect(result.current.incidentError).toBe(
      "Không kết nối được máy chủ. Vui lòng thử lại."
    );
  });

  it("gửi thành công: đóng modal, xoá incidentError", async () => {
    stubTrip();
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () =>
        HttpResponse.json(envelope(incidentResponse))
      )
    );

    const { result } = renderHook(() => useDieuHanhPage({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    act(() => result.current.openIncidentModal());

    await act(async () => {
      await result.current.submitIncident("PASSENGER_NO_SHOW", "Khách không có mặt");
    });

    expect(result.current.incidentOpen).toBe(false);
    expect(result.current.incidentError).toBeNull();
  });

  it("thử lại sau lỗi: chỉ gọi API đúng 1 lần ở lần thử kế tiếp, xoá lỗi cũ khi mở lại", async () => {
    stubTrip();
    let calls = 0;
    server.use(
      http.post(`${base}/me/driver-trips/:id/incidents`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json({ code: 7, message: "Không gửi được báo cáo" });
        }
        return HttpResponse.json(envelope(incidentResponse));
      })
    );

    const { result } = renderHook(() => useDieuHanhPage({ tripId: TRIP_ID }));
    await waitFor(() => expect(result.current.trip).not.toBeNull());

    act(() => result.current.openIncidentModal());

    await act(async () => {
      await result.current.submitIncident("PASSENGER_NO_SHOW", "Khách không có mặt");
    });
    expect(calls).toBe(1);
    expect(result.current.incidentError).toBe("Không gửi được báo cáo");

    act(() => result.current.openIncidentModal());
    expect(result.current.incidentError).toBeNull();

    await act(async () => {
      await result.current.submitIncident("PASSENGER_NO_SHOW", "Khách không có mặt");
    });
    expect(calls).toBe(2);
    expect(result.current.incidentOpen).toBe(false);
    expect(result.current.incidentError).toBeNull();
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

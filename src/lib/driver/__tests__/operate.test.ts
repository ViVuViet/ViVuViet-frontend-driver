import { describe, expect, it } from "vitest";
import { normalizeOperateTrip } from "../operate";

describe("normalizeOperateTrip", () => {
  it("BUG-DRV-05: computes expected cash total from fareAmount even when unpaid", () => {
    const result = normalizeOperateTrip({
      trip: {
        id: "t-1",
        tripCode: "OP-01",
        routeName: "Hà Nội - Quảng Ninh",
        departureAt: "2026-12-12T01:00:00Z",
        expectedArrivalAt: "2026-12-12T04:30:00Z",
        status: "IN_PROGRESS",
      },
      vehicle: { plateNumber: "14B-99999" },
      passengers: [
        {
          id: "p1",
          passengerName: "Nguyễn A",
          passengerPhone: "0912345678",
          fareAmount: 250000,
          paymentCollected: false,
          collectedAmount: 0,
          passengerTripStatus: "PICKED_UP",
        },
        {
          id: "p2",
          passengerName: "Trần B",
          passengerPhone: "0987654321",
          fareAmount: 250000,
          paymentCollected: true,
          collectedAmount: 250000,
          passengerTripStatus: "WAITING_PICKUP",
        },
      ],
    });

    expect(result.code).toBe("OP-01");
    expect(result.from).toBe("Hà Nội");
    expect(result.to).toBe("Quảng Ninh");
    expect(result.progress.boarded).toBe(1);
    expect(result.progress.cashCollected).toBe(250000);

    const expectedSummary = result.summary.find((s) => s.label === "Tiền mặt dự kiến");
    expect(expectedSummary?.value).toContain("500.000");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { acceptTripAPI } from "../accept-trip";
import { listTripsAPI } from "../list-trips";
import { tripPath } from "../_shared";

vi.mock("@/api/method", () => ({
  authApi: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { authApi } from "@/api/method";

describe("driver trips API modules", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("tripPath URL-encodes tripId and appends optional suffix", () => {
    expect(tripPath("id/1")).toBe("/me/driver/trips/id%2F1");
    expect(tripPath("t-1", "accept")).toBe("/me/driver/trips/t-1/accept");
  });

  it("listTripsAPI fetches missing trip details and tolerates detail fetch failure", async () => {
    vi.mocked(authApi.get)
      .mockResolvedValueOnce([
        { trip: { id: "t-1", routeName: "HN - HP" } },
        { trip: { id: "t-2", routeName: "HN - QN" } },
      ])
      .mockResolvedValueOnce({
        trip: { id: "t-1", departureAt: "2026-12-12T08:00:00Z" },
        assignmentStatus: "ACCEPTED",
        passengerCount: 7,
      })
      .mockRejectedValueOnce(new Error("404"));

    const trips = await listTripsAPI();
    expect(trips).toHaveLength(2);
    expect(trips[0].assignmentStatus).toBe("ACCEPTED");
    expect(trips[0].passengerCount).toBe(7);
    expect(trips[1].id).toBe("t-2");
  });

  it("acceptTripAPI sends POST to accept endpoint", async () => {
    vi.mocked(authApi.post).mockResolvedValue({ assignmentStatus: "ACCEPTED" });
    const res = await acceptTripAPI("t-9");
    expect(authApi.post).toHaveBeenCalledWith("/me/driver/trips/t-9/accept", {});
    expect(res.assignmentStatus).toBe("ACCEPTED");
  });
});

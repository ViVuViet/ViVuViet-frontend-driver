import { describe, expect, it } from "vitest";
import { needsTripDetail, normalizeDriverTrip, normalizeTripDetail } from "../trips";
import type { DriverTripListItem } from "@/types/driver";

describe("driver trips normalizers", () => {
  it("needsTripDetail detects incomplete list items", () => {
    const incomplete: DriverTripListItem = { trip: { id: "t1", routeName: "HN - HP" } };
    expect(needsTripDetail(incomplete)).toBe(true);

    const complete: DriverTripListItem = {
      trip: { id: "t1", departureAt: "2026-12-12T08:00:00Z", routeName: "HN - HP" },
      vehicle: {
        vehicleModel: "Limousine",
        passengerCapacity: 9,
        inspectionExpiresOn: "2027-01-01",
        status: "ACTIVE",
      },
    };
    expect(needsTripDetail(complete)).toBe(false);
  });

  it("normalizeDriverTrip merges detail over item fields", () => {
    const merged = normalizeDriverTrip(
      { trip: { id: "t1", tripCode: "VV-01" }, assignmentStatus: "ASSIGNED" },
      {
        trip: { id: "t1", routeName: "Hà Nội - Hải Phòng", departureAt: "2026-12-12T08:00:00Z" },
        assignmentStatus: "ACCEPTED",
        passengerCount: 5,
      }
    );
    expect(merged.assignmentStatus).toBe("ACCEPTED");
    expect(merged.passengerCount).toBe(5);
    expect(merged.routeName).toBe("Hà Nội - Hải Phòng");
  });

  it("normalizeTripDetail builds assignment steps, stats, and passenger list", () => {
    const detail = normalizeTripDetail({
      trip: {
        id: "t1",
        tripCode: "VV-10",
        routeName: "Hà Nội - Nam Định",
        departureAt: "2026-12-12T08:00:00Z",
        expectedArrivalAt: "2026-12-12T10:00:00Z",
        status: "SCHEDULED",
      },
      vehicle: { plateNumber: "29B12345", vehicleModel: "Ford Transit", passengerCapacity: 16 },
      assignmentStatus: "PREPARING",
      passengerCount: 2,
      distanceKm: 90,
      durationMinutes: 120,
      passengers: [
        { id: "tk1", passengerName: "An", fareAmount: 150000, passengerTripStatus: "PICKED_UP" },
        { id: "tk2", passengerName: "Bình", fareAmount: 150000, paymentCollected: true, collectedAmount: 150000 },
      ],
    });

    expect(detail.code).toBe("VV-10");
    expect(detail.totalSeats).toBe(16);
    expect(detail.passengers).toHaveLength(2);
    expect(detail.passengers[0].picked).toBe(true);
    expect(detail.passengers[1].paid).toBe(true);
    expect(detail.assignment.steps[2].state).toBe("done");
    expect(detail.assignment.steps[3].state).toBe("current");
  });
});

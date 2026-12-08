import { describe, expect, it } from "vitest";
import {
  addDays,
  buildWeekDays,
  formatLongDate,
  formatShortDate,
  formatWeekRange,
  mapTripStatus,
  periodFromTime,
  pickFocusDate,
  relativeWeekLabel,
  startOfWeek,
  todayKey,
  tripsForDate,
} from "../schedule";
import type { ScheduleTrip } from "@/types/driver";

const sampleTrip: ScheduleTrip = {
  id: "t-1",
  tripCode: "TRIP-1",
  tripStatus: "SCHEDULED",
  assignmentStatus: "ASSIGNED",
  passengerCount: 4,
  departureAt: "2026-12-12T01:30:00.000Z",
  expectedArrivalAt: "2026-12-12T03:30:00.000Z",
  routeName: "Hà Nội - Hải Phòng",
  routeCode: "HN-HP",
  vehicleModel: "Limousine",
  plateNumber: "29B12345",
};

describe("schedule utilities", () => {
  it("BUG-DRV-06: handles empty or malformed dateKeys in formatShortDate/formatLongDate", () => {
    expect(formatShortDate("")).toBe("--/--");
    expect(formatLongDate("")).toBe("--/--/----");
    expect(formatShortDate("2026-12-12")).toBe("12/12");
    expect(formatLongDate("2026-12-12")).toBe("12/12/2026");
  });

  it("computes week starts, ranges, and relative labels", () => {
    expect(addDays("2026-12-12", 2)).toBe("2026-12-14");
    expect(startOfWeek("2026-12-12")).toBe("2026-12-07");
    expect(formatWeekRange("2026-12-07")).toBe("07/12 – 13/12");

    const thisWeek = startOfWeek(todayKey());
    expect(relativeWeekLabel(thisWeek)).toBe("Tuần này");
    expect(relativeWeekLabel(addDays(thisWeek, -7))).toBe("Tuần trước");
    expect(relativeWeekLabel(addDays(thisWeek, 7))).toBe("Tuần sau");
  });

  it("maps trip and assignment statuses and periods accurately", () => {
    expect(periodFromTime("--:--")).toBe("Sáng");
    expect(periodFromTime("13:00")).toBe("Trưa");
    expect(periodFromTime("16:00")).toBe("Chiều");
    expect(periodFromTime("20:00")).toBe("Tối");

    expect(mapTripStatus("IN_PROGRESS", "ACCEPTED")).toBe("dang-chay");
    expect(mapTripStatus("COMPLETED", "ARRIVED")).toBe("hoan-thanh");
    expect(mapTripStatus("SCHEDULED", "PREPARING")).toBe("chuan-bi");
    expect(mapTripStatus("SCHEDULED", "REJECTED")).toBe("da-huy");
  });

  it("filters trips for date, picks nearest focus date, and builds 7 week days", () => {
    expect(tripsForDate([sampleTrip], "2026-12-12")).toHaveLength(1);
    expect(pickFocusDate([sampleTrip], "2026-12-10")).toBe("2026-12-12");
    expect(pickFocusDate([], "2026-12-10")).toBe("2026-12-10");

    const days = buildWeekDays("2026-12-07", [sampleTrip], "2026-12-12");
    expect(days).toHaveLength(7);
    expect(days[5].isToday).toBe(true);
    expect(days[5].trips).toHaveLength(1);
  });
});

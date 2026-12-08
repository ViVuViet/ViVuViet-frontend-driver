import { describe, expect, it } from "vitest";
import type {
  DriverVehicleDocument,
  DriverVehicleRecentTrip,
  DriverVehicleResponse,
} from "@/types/driver";
import {
  normalizeVehicle,
  normalizeVehicleDocuments,
  normalizeVehicleRecentTrips,
} from "../vehicle";

describe("driver vehicle normalizers", () => {
  it("BUG-DRV-03: handles null passengerCapacity cleanly", () => {
    const payload: DriverVehicleResponse = {
      id: "v1",
      companyId: "c1",
      plateNumber: "29B-12345",
      vehicleModel: "Hyundai",
      passengerCapacity: null as unknown as number,
      inspectionExpiresOn: "",
      vehicleType: "Limousine",
      manufacturingYear: 2024,
      fuelType: "Dầu",
      color: "Trắng",
      status: "ACTIVE",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    };

    const v = normalizeVehicle(payload);

    expect(v.status).toBe("Hoạt động");
    expect(v.specs.find((s) => s.label === "Số chỗ")?.value).toBe("—");
  });

  it("BUG-DRV-03: strips dangling middot when documentNumber and issuer are missing and supports VALID status", () => {
    const items: DriverVehicleDocument[] = [
      {
        id: "d1",
        type: "INSPECTION",
        documentNumber: "",
        issuer: "",
        description: "",
        issuedOn: "",
        expiresOn: "2027-06-01",
        status: "VALID",
        updatedAt: "",
      },
      {
        id: "d2",
        type: "REGISTRATION",
        documentNumber: "DK-99",
        issuer: "Cục ĐK",
        description: "",
        issuedOn: "",
        expiresOn: "",
        status: "ACTIVE",
        updatedAt: "",
      },
    ];

    const docs = normalizeVehicleDocuments(items);

    expect(docs[0].detail).toBe("—");
    expect(docs[0].valid).toBe(true);
    expect(docs[1].detail).toBe("DK-99 · Cục ĐK");
  });

  it("BUG-DRV-04: formats recent trips with actual date instead of hardcoding Today", () => {
    const recent: DriverVehicleRecentTrip[] = [
      {
        assignmentStatus: "COMPLETED",
        passengerCount: 10,
        passengers: [],
        vehicle: { id: "v1", plateNumber: "29B-12345" },
        trip: {
          id: "t1",
          tripCode: "TR-1",
          status: "COMPLETED",
          routeName: "Hà Nội - Hải Phòng",
          departureAt: "2025-01-15T01:30:00Z",
        },
      },
    ];

    const trips = normalizeVehicleRecentTrips(recent);

    expect(trips[0].success).toBe(true);
    expect(trips[0].time).not.toContain("Hôm nay");
    expect(trips[0].time).toMatch(/15[-/]01/);
  });
});

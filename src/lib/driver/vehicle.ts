import type { Vehicle, VehicleDocument, VehicleSpec, VehicleTrip } from "@/types";
import type {
  DriverVehicleDocument,
  DriverVehicleRecentTrip,
  DriverVehicleResponse,
} from "@/types/driver";
import { formatExpiryDate, formatWhen } from "@/utils/format";

export function normalizeVehicle(
  api: DriverVehicleResponse
): Vehicle {
  const specs: VehicleSpec[] = [
    { label: "Loại xe", value: api.vehicleType || "—" },
    { label: "Biển số", value: api.plateNumber || "—" },
    {
      label: "Số chỗ",
      value:
        api.passengerCapacity != null && Number.isFinite(api.passengerCapacity)
          ? `${api.passengerCapacity} chỗ`
          : "—",
    },
    { label: "Năm sản xuất", value: String(api.manufacturingYear || "—") },
    { label: "Nhiên liệu", value: api.fuelType || "—" },
    { label: "Màu xe", value: api.color || "—" },
    { label: "Kiểm định đến", value: formatExpiryDate(api.inspectionExpiresOn) },
  ];

  return {
    name: api.vehicleModel || "Xe",
    plate: api.plateNumber || "—",
    status: api.status === "ACTIVE" ? "Hoạt động" : api.status || "—",
    specs,
  };
}

export function normalizeVehicleDocuments(
  api: DriverVehicleDocument[]
): VehicleDocument[] {
  return api.map((doc) => ({
    id: doc.id,
    name: doc.type || doc.description || "Giấy tờ",
    detail:
      [doc.documentNumber, doc.issuer]
        .map((v) => v?.trim())
        .filter(Boolean)
        .join(" · ") || "—",
    valid: doc.status === "ACTIVE" || doc.status === "VALID",
    expiry: formatExpiryDate(doc.expiresOn),
  }));
}

export function normalizeVehicleRecentTrips(
  api: DriverVehicleRecentTrip[]
): VehicleTrip[] {
  return api.map((item) => {
    const isCompleted = item.assignmentStatus === "COMPLETED";

    return {
      id: item.trip.tripCode || item.trip.id,
      route: item.trip.routeName || "—",
      time: item.trip.departureAt ? `Hom nay · ${formatWhen(item.trip.departureAt)}` : "—",
      success: isCompleted,
    };
  });
}

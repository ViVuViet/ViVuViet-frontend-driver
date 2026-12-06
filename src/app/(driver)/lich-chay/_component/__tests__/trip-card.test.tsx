import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Trip } from "@/types";
import { TripCard } from "../trip-card";

const baseTrip: Trip = {
  id: "trip-1",
  time: "08:30",
  period: "Sáng",
  from: "Hà Nội",
  to: "Hải Phòng",
  passengers: "12",
  vehicle: "Limousine 16 chỗ",
  status: "chua-nhan",
  tripCode: "VV-101",
  assignmentStatus: "ASSIGNED",
};

describe("TripCard", () => {
  it("renders trip summary and accept/reject controls for ASSIGNED trips", async () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    const user = userEvent.setup();

    render(<TripCard trip={baseTrip} onAccept={onAccept} onReject={onReject} />);

    expect(screen.getByText("08:30")).toBeInTheDocument();
    expect(screen.getByText("Chưa nhận lệnh")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Xác nhận nhận chuyến" }));
    await user.click(screen.getByRole("button", { name: "Từ chối chuyến" }));

    expect(onAccept).toHaveBeenCalledWith(baseTrip);
    expect(onReject).toHaveBeenCalledWith(baseTrip);
  });

  it("renders status transition button for ACCEPTED trips", async () => {
    const onAssignmentStatus = vi.fn();
    const user = userEvent.setup();
    const acceptedTrip: Trip = { ...baseTrip, status: "da-nhan", assignmentStatus: "ACCEPTED" };

    render(<TripCard trip={acceptedTrip} onAssignmentStatus={onAssignmentStatus} />);

    await user.click(screen.getByRole("button", { name: /chuẩn bị/i }));
    expect(onAssignmentStatus).toHaveBeenCalledWith(acceptedTrip, "PREPARING");
  });
});

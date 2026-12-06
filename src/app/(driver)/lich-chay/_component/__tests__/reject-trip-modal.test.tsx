import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Trip } from "@/types";
import { RejectTripModal } from "../reject-trip-modal";

const sampleTrip: Trip = {
  id: "trip-1",
  time: "09:00",
  period: "Sáng",
  from: "Hà Nội",
  to: "Nam Định",
  passengers: "8",
  vehicle: "Ford Transit",
  status: "chua-nhan",
};

describe("RejectTripModal", () => {
  it("blocks short rejection reasons and calls onConfirm + onClose on valid submit", async () => {
    const onConfirm = vi.fn().mockResolvedValue(true);
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <RejectTripModal
        trip={sampleTrip}
        submitting={false}
        error={null}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    const textarea = screen.getByRole("textbox");
    const submitBtn = screen.getByRole("button", { name: "Xác nhận từ chối" });

    await user.type(textarea, "hi");
    expect(submitBtn).toBeDisabled();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.clear(textarea);
    await user.type(textarea, "Xe đang bảo dưỡng đột xuất");
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    expect(onConfirm).toHaveBeenCalledWith("Xe đang bảo dưỡng đột xuất");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AssignmentPanel } from "../assignment-panel";

const sampleAssignment = {
  label: "Chưa nhận lệnh",
  hint: "Xác nhận nhận lệnh để chuẩn bị.",
  steps: [
    { label: "Chưa nhận lệnh", state: "current" as const },
    { label: "Đã nhận lệnh", state: "upcoming" as const },
    { label: "Đã chuẩn bị", state: "upcoming" as const },
    { label: "Đã tới", state: "upcoming" as const },
  ],
};

describe("AssignmentPanel", () => {
  it("renders assignment timeline and fires onAccept for ASSIGNED trips", async () => {
    const onAccept = vi.fn();
    const user = userEvent.setup();

    render(
      <AssignmentPanel
        assignment={sampleAssignment}
        assignmentStatus="ASSIGNED"
        onAccept={onAccept}
        onPreparing={vi.fn()}
        onArrived={vi.fn()}
        isAccepting={false}
        isPreparing={false}
        isArrived={false}
      />
    );

    expect(screen.getByText("Trạng thái lệnh phân công")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /nhận lệnh/i }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });
});

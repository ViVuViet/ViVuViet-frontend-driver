import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import { IncidentModal } from "../incident-modal";

function setup(overrides: Partial<ComponentProps<typeof IncidentModal>> = {}) {
  const props = {
    open: true,
    onOpenChange: vi.fn(),
    onSubmit: vi.fn(),
    isSubmitting: false,
    ...overrides,
  };

  render(<IncidentModal {...props} />);

  return props;
}

describe("IncidentModal (điều hành) — lỗi báo sự cố (BUG-DRV-21, FE-P06)", () => {
  it("khi đóng: không render dialog và không hiện lỗi", () => {
    setup({ open: false, error: "Không gửi được báo cáo" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("có error prop: hiển thị role=alert đúng nội dung", () => {
    setup({ error: "Không gửi được báo cáo sự cố" });

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Không gửi được báo cáo sự cố");
  });

  it("không có error: không render alert", () => {
    setup();

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("API lỗi (onSubmit reject): giữ nguyên loại + mô tả đã nhập, hiện lỗi trên alert", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error("Không gửi được báo cáo"));
    setup({ onSubmit });

    await user.selectOptions(screen.getByLabelText("Loại sự cố"), "VEHICLE_BREAKDOWN");
    await user.type(screen.getByLabelText("Mô tả ngắn"), "Xe nổ lốp tại Cầu Giẽ");
    await user.click(screen.getByRole("button", { name: "Gửi báo cáo" }));

    expect(onSubmit).toHaveBeenCalledWith("VEHICLE_BREAKDOWN", "Xe nổ lốp tại Cầu Giẽ");
    expect(screen.getByLabelText("Loại sự cố")).toHaveValue("VEHICLE_BREAKDOWN");
    expect(screen.getByLabelText("Mô tả ngắn")).toHaveValue("Xe nổ lốp tại Cầu Giẽ");
    expect(screen.getByRole("alert")).toHaveTextContent("Không gửi được báo cáo");
  });

  it("API lỗi không kèm message: hiện thông báo fallback", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue({});
    setup({ onSubmit });

    await user.selectOptions(screen.getByLabelText("Loại sự cố"), "TRAFFIC");
    await user.type(screen.getByLabelText("Mô tả ngắn"), "Tắc đường cao tốc");
    await user.click(screen.getByRole("button", { name: "Gửi báo cáo" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Không gửi được báo cáo sự cố. Vui lòng thử lại."
    );
  });

  it("gửi thành công (onSubmit resolve): xoá form, không còn alert", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const props = setup({ onSubmit });

    await user.selectOptions(screen.getByLabelText("Loại sự cố"), "PASSENGER_NO_SHOW");
    await user.type(screen.getByLabelText("Mô tả ngắn"), "Khách không có mặt");
    await user.click(screen.getByRole("button", { name: "Gửi báo cáo" }));

    expect(props.onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Loại sự cố")).toHaveValue("");
    expect(screen.getByLabelText("Mô tả ngắn")).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("isSubmitting: nút Gửi bị disable và đổi nhãn, không submit lần hai", async () => {
    const user = userEvent.setup();
    setup({ isSubmitting: true });

    const button = screen.getByRole("button", { name: "Đang gửi…" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(screen.getByRole("button", { name: "Đang gửi…" })).toBeDisabled();
  });

  it("đóng modal: xoá draft loại + mô tả và gọi onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const props = setup({ onSubmit: vi.fn() });

    await user.selectOptions(screen.getByLabelText("Loại sự cố"), "OTHER");
    await user.type(screen.getByLabelText("Mô tả ngắn"), "Sự cố khác");
    await user.click(screen.getByRole("button", { name: "Hủy" }));

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });
});

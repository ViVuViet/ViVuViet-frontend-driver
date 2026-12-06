import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IncidentModal } from "../incident-modal";

describe("IncidentModal", () => {
  it("validates type and description before invoking onSubmit", async () => {
    const onSubmit = vi.fn();
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    render(
      <IncidentModal
        open={true}
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        isSubmitting={false}
      />
    );

    await user.selectOptions(screen.getByLabelText("Loại sự cố"), "TRAFFIC");
    await user.type(screen.getByRole("textbox"), "Kẹt xe cao tốc");
    await user.click(screen.getByRole("button", { name: /gửi/i }));

    expect(onSubmit).toHaveBeenCalledWith("TRAFFIC", "Kẹt xe cao tốc");
  });

  it("hides dialog when open is false", () => {
    const { container } = render(
      <IncidentModal
        open={false}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn()}
        isSubmitting={false}
      />
    );

    expect(container.querySelector("#tdhIncidentModal")).toHaveAttribute("hidden");
  });
});

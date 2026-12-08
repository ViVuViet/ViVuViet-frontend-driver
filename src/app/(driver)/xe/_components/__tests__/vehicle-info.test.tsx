import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VehicleInfo } from "../vehicle-info";

describe("VehicleInfo", () => {
  it("shows loading badge when vehicle is null", () => {
    render(<VehicleInfo vehicle={null} adminNote="Lien he dieu hanh" />);
    expect(screen.getByText("Đang tải...")).toBeInTheDocument();
    expect(screen.getByText("Lien he dieu hanh")).toBeInTheDocument();
  });

  it("renders vehicle specs and status badge when provided", () => {
    render(
      <VehicleInfo
        vehicle={{
          name: "Hyundai Solati",
          plate: "29B-55555",
          status: "Hoạt động",
          specs: [
            { label: "Số chỗ", value: "16 chỗ" },
            { label: "Nhiên liệu", value: "Dầu" },
          ],
        }}
        adminNote="Note"
      />
    );

    expect(screen.getByText("Hyundai Solati")).toBeInTheDocument();
    expect(screen.getByText("29B-55555")).toBeInTheDocument();
    expect(screen.getByText("Hoạt động")).toBeInTheDocument();
    expect(screen.getByText("16 chỗ")).toBeInTheDocument();
  });
});

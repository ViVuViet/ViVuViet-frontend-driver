import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VehicleTrips } from "../vehicle-trips";

describe("VehicleTrips", () => {
  it("renders recent trips with completed and failed badges", () => {
    render(
      <VehicleTrips
        trips={[
          { id: "t1", route: "Hà Nội - Hải Phòng", time: "Hôm nay · 08:00", success: true },
          { id: "t2", route: "Hà Nội - Vinh", time: "10/12 · 14:00", success: false },
        ]}
      />
    );

    expect(screen.getByText("Hà Nội - Hải Phòng")).toBeInTheDocument();
    expect(screen.getByText("Hoàn thành")).toBeInTheDocument();
    expect(screen.getByText("Thất bại")).toBeInTheDocument();
  });
});

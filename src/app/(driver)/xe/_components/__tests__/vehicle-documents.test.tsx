import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VehicleDocuments } from "../vehicle-documents";

describe("VehicleDocuments", () => {
  it("renders valid and expired vehicle document badges", () => {
    render(
      <VehicleDocuments
        documents={[
          {
            id: "d1",
            name: "Đăng kiểm",
            detail: "DK-01 · Cục ĐK",
            valid: true,
            expiry: "HSD 12/27",
          },
          {
            id: "d2",
            name: "Bảo hiểm TNDS",
            detail: "BH-02 · PVI",
            valid: false,
            expiry: "HSD 01/25",
          },
        ]}
        documentsUpdatedAt="12/12/2026"
      />
    );

    expect(screen.getByText("Cập nhật 12/12/2026")).toBeInTheDocument();
    expect(screen.getByText("Còn hiệu lực")).toBeInTheDocument();
    expect(screen.getByText("Hết hiệu lực")).toBeInTheDocument();
  });
});

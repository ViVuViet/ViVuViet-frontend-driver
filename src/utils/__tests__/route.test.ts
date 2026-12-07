import { describe, expect, it } from "vitest";
import { splitRouteName } from "../route";

describe("splitRouteName", () => {
  it("splits common route delimiters", () => {
    expect(splitRouteName("Hà Nội - Hải Phòng")).toEqual(["Hà Nội", "Hải Phòng"]);
    expect(splitRouteName("Bến xe Mỹ Đình → Đà Nẵng")).toEqual([
      "Bến xe Mỹ Đình",
      "Đà Nẵng",
    ]);
    expect(splitRouteName("Sài Gòn đi Đà Lạt")).toEqual(["Sài Gòn", "Đà Lạt"]);
  });

  it("preserves chained destinations and falls back on single segment", () => {
    expect(splitRouteName("Hà Nội -> Phủ Lý -> Ninh Bình")).toEqual([
      "Hà Nội",
      "Phủ Lý - Ninh Bình",
    ]);
    expect(splitRouteName("  Tuyến nội thành  ")).toEqual(["Tuyến nội thành", ""]);
  });
});

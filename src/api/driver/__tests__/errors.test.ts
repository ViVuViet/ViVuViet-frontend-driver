import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/types";
import { DriverApiError, runDriverRequest } from "../errors";

describe("driver API error wrapper", () => {
  it("passes through successful promises and preserves DriverApiError", async () => {
    await expect(runDriverRequest(async () => "ok")).resolves.toBe("ok");

    const existing = new DriverApiError("Loi da boc", 409);
    await expect(
      runDriverRequest(async () => {
        throw existing;
      })
    ).rejects.toBe(existing);
  });

  it("converts ApiError and unknown failures to DriverApiError", async () => {
    await expect(
      runDriverRequest(async () => {
        throw new ApiError(4, "Không hợp lệ", 400);
      })
    ).rejects.toMatchObject({ name: "DriverApiError", status: 400, message: "Không hợp lệ" });

    await expect(
      runDriverRequest(async () => {
        throw new Error("socket closed");
      })
    ).rejects.toMatchObject({ name: "DriverApiError", status: 0 });
  });
});

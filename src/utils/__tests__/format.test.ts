import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatDistance,
  formatDuration,
  formatExpiryDate,
  formatInspection,
  formatLocalTime,
  formatMoney,
  formatTime,
  formatTripTime,
  formatWhen,
  maskPhone,
} from "../format";

describe("format utilities", () => {
  it("masks 10-digit phone numbers and keeps short strings", () => {
    expect(maskPhone("0912345678")).toBe("0912 *** 678");
    expect(maskPhone("091-234-5678")).toBe("0912 *** 678");
    expect(maskPhone("12345")).toBe("12345");
  });

  it("BUG-DRV-01: formatMoney and formatCurrency handle invalid numbers gracefully", () => {
    expect(formatMoney(150000)).toContain("150.000");
    expect(formatMoney(Number.NaN)).toBe("—");
    expect(formatMoney(null)).toBe("—");
    expect(formatCurrency(undefined)).toBe("—");
    expect(formatCurrency(200000)).toContain("200.000");
  });

});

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

  it("BUG-DRV-01: formatExpiryDate and formatTripTime reject invalid ISO strings", () => {
    expect(formatExpiryDate("invalid-date")).toBe("—");
    expect(formatExpiryDate(undefined)).toBe("—");
    expect(formatExpiryDate("2027-05-15")).toBe("HSD 05/27");
    expect(formatTripTime("not-a-date")).toBe("—");
    expect(formatTripTime(undefined)).toBe("—");
  });

  it("formats time in Asia/Ho_Chi_Minh and local time safely", () => {
    expect(formatTime(undefined)).toBe("--:--");
    expect(formatTime("2026-12-12T01:30:00.000Z")).toBe("08:30");
    expect(formatLocalTime("invalid")).toBe("--:--");
    expect(formatWhen(undefined)).toBe("—");
    expect(formatWhen("bad")).toBe("—");
  });

  it("formats duration, distance, and inspection label", () => {
    expect(formatDuration(null)).toBe("—");
    expect(formatDuration(0)).toBe("—");
    expect(formatDuration(90)).toBe("1 giờ 30 phút");
    expect(formatDuration(120)).toBe("2 giờ");
    expect(formatDuration(45)).toBe("45 phút");

    expect(formatDistance(-5)).toBe("—");
    expect(formatDistance(125.5)).toBe("125,5 km");

    expect(formatInspection(null)).toBe("");
    expect(formatInspection("bad")).toBe("");
    expect(formatInspection("2027-08-20")).toBe("Đăng kiểm 08/2027");
  });
});

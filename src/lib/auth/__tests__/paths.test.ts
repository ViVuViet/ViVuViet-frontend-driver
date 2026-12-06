import { describe, expect, it } from "vitest";
import { FORBIDDEN_PATH, LOGIN_PATH, safeRedirectPath } from "../paths";

describe("auth path guards", () => {
  it("exports expected route constants", () => {
    expect(LOGIN_PATH).toBe("/dang-nhap");
    expect(FORBIDDEN_PATH).toBe("/khong-co-quyen");
  });

  it("allows valid internal relative paths and blocks open redirects", () => {
    expect(safeRedirectPath("/chuyen?tripId=1")).toBe("/chuyen?tripId=1");
    expect(safeRedirectPath("  /xe  ")).toBe("/xe");
    expect(safeRedirectPath("//evil.com", "/")).toBe("/");
    expect(safeRedirectPath("/\\evil.com", "/")).toBe("/");
    expect(safeRedirectPath("https://evil.com", "/")).toBe("/");
  });

  it("prevents redirect loops back to login page", () => {
    expect(safeRedirectPath("/dang-nhap", "/")).toBe("/");
    expect(safeRedirectPath("/dang-nhap?next=/", "/")).toBe("/");
    expect(safeRedirectPath(undefined, "/")).toBe("/");
  });
});

import { describe, expect, it } from "vitest";
import {
  decodeJwtClaims,
  displayNameFromIdentifier,
  isTokenExpired,
  rolesFromValues,
  userFromAccessToken,
} from "../token";

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: unknown) => {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.sig`;
}

describe("JWT token helpers", () => {
  it("decodes UTF-8 JWT payloads and rejects malformed tokens", () => {
    const token = makeJwt({ sub: "u1", name: "Nguyễn Tài Xế", exp: 4102444800 });
    expect(decodeJwtClaims(token)).toMatchObject({ sub: "u1", name: "Nguyễn Tài Xế" });
    expect(decodeJwtClaims("invalid")).toBeNull();
    expect(decodeJwtClaims("a.!!!.c")).toBeNull();
  });

  it("checks expiration timestamps with optional clock skew", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 600;
    const pastExp = Math.floor(Date.now() / 1000) - 60;
    expect(isTokenExpired({ exp: futureExp })).toBe(false);
    expect(isTokenExpired({ exp: pastExp })).toBe(true);
    expect(isTokenExpired(null)).toBe(true);
  });

  it("extracts roles and display names cleanly", () => {
    expect(rolesFromValues(["ROLE_DRIVER:c1", "unknown"])).toEqual(["driver"]);
    expect(rolesFromValues([])).toEqual(["driver"]);
    expect(displayNameFromIdentifier("nguyen.van_a@vivuviet.vn")).toBe("Nguyen Van A");
  });

  it("builds AuthUser preferring backend profile over JWT claims", () => {
    const token = makeJwt({
      sub: "u-99",
      authorities: ["DRIVER:comp-1"],
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    const user = userFromAccessToken(token, "fallback@test.vn", {
      id: "u-99",
      fullName: "Trần Văn B",
      phone: "0912345678",
      authorities: ["DRIVER:comp-1"],
    });

    expect(user).not.toBeNull();
    expect(user?.name).toBe("Trần Văn B");
    expect(user?.identifier).toBe("0912345678");
    expect(user?.roles).toEqual(["driver"]);
    expect(user?.permissions).toContain("trips:read");
  });
});

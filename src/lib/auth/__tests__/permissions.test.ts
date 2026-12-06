import { describe, expect, it } from "vitest";
import {
  DEFAULT_ROLE,
  hasAnyRole,
  hasPermission,
  hasRole,
  normalizeRole,
  permissionsForRoles,
  requiredPermissionForPath,
} from "../permissions";
import type { AuthUser } from "@/types/auth";

describe("auth permissions", () => {
  it("normalizes role aliases, prefixes, and scoped suffixes", () => {
    expect(DEFAULT_ROLE).toBe("driver");
    expect(normalizeRole("ROLE_DRIVER:comp-123")).toBe("driver");
    expect(normalizeRole("tài xế")).toBe("driver");
    expect(normalizeRole("điều phối")).toBe("dispatcher");
    expect(normalizeRole("administrator")).toBe("admin");
    expect(normalizeRole("khach_hang")).toBe("customer");
    expect(normalizeRole("unknown_role")).toBeNull();
  });

  it("computes permissions and checks RBAC predicates", () => {
    const driverUser: AuthUser = {
      id: "u1",
      identifier: "driver@test.vn",
      name: "Tai Xe",
      roles: ["driver"],
      permissions: permissionsForRoles(["driver"]),
    };

    expect(hasRole(driverUser, "driver")).toBe(true);
    expect(hasAnyRole(driverUser, ["admin", "driver"])).toBe(true);
    expect(hasPermission(driverUser, "trips:read")).toBe(true);
    expect(hasPermission(driverUser, "vehicle:read")).toBe(true);
    expect(hasPermission(null, "trips:read")).toBe(false);

    const customerUser: AuthUser = {
      id: "u2",
      identifier: "cust@test.vn",
      name: "Khach",
      roles: ["customer"],
      permissions: permissionsForRoles(["customer"]),
    };
    expect(hasPermission(customerUser, "operations:update")).toBe(false);
  });

  it("maps application routes to required permissions", () => {
    expect(requiredPermissionForPath("/")).toBe("dashboard:read");
    expect(requiredPermissionForPath("/chuyen")).toBe("trips:read");
    expect(requiredPermissionForPath("/dieu-hanh")).toBe("operations:update");
    expect(requiredPermissionForPath("/xe")).toBe("vehicle:read");
    expect(requiredPermissionForPath("/ho-so")).toBe("profile:read");
    expect(requiredPermissionForPath("/dang-nhap")).toBeNull();
  });
});

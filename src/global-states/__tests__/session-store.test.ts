import { beforeEach, describe, expect, it } from "vitest";
import { useSessionStore } from "../session-store";
import type { AuthUser } from "@/types/auth";

const sampleUser: AuthUser = {
  id: "u-1",
  identifier: "tx@vivuviet.vn",
  name: "Nguyễn Văn X",
  roles: ["driver"],
  permissions: ["trips:read"],
};

describe("useSessionStore", () => {
  beforeEach(() => {
    useSessionStore.setState({ user: null, ready: false, readyWithUser: false });
  });

  it("tracks readyWithUser when markReady runs after setUser", () => {
    useSessionStore.getState().setUser(sampleUser);
    expect(useSessionStore.getState().readyWithUser).toBe(false);

    useSessionStore.getState().markReady();
    expect(useSessionStore.getState().ready).toBe(true);
    expect(useSessionStore.getState().readyWithUser).toBe(true);
  });

  it("BUG-DRV-02: updates readyWithUser when setUser runs after markReady", () => {
    useSessionStore.getState().markReady();
    expect(useSessionStore.getState().readyWithUser).toBe(false);

    useSessionStore.getState().setUser(sampleUser);
    expect(useSessionStore.getState().readyWithUser).toBe(true);

    useSessionStore.getState().setUser(null);
    expect(useSessionStore.getState().readyWithUser).toBe(false);
  });

  it("clearSession clears user and readyWithUser", () => {
    useSessionStore.getState().setUser(sampleUser);
    useSessionStore.getState().markReady();
    useSessionStore.getState().clearSession();

    expect(useSessionStore.getState().user).toBeNull();
    expect(useSessionStore.getState().readyWithUser).toBe(false);
  });
});
